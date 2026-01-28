const functions = require('firebase-functions');
const admin = require('firebase-admin');
const axios = require('axios');

admin.initializeApp();
const db = admin.firestore();

const PRINTNODE_API = 'https://api.printnode.com';

// ─── Helper: Get printer config ─────────────────────────────────────────────
async function getPrinterConfig() {
  const snap = await db.doc('printerConfig/default').get();
  return snap.exists ? snap.data() : null;
}

// ─── Helper: Format receipt text ────────────────────────────────────────────
function formatReceipt(order, orderId) {
  const W = 42;
  const center = (t) => ' '.repeat(Math.max(0, Math.floor((W - t.length) / 2))) + t;
  const sep = (c = '-') => c.repeat(W);
  const lr = (l, r) => l + ' '.repeat(Math.max(1, W - l.length - r.length)) + r;

  const lines = [];
  lines.push('', sep('='));
  lines.push(center('PIZZA FIRE KITCHEN'));
  lines.push(center('1234 Fire Lane, Phila, PA'));
  lines.push(center('(215) 555-FIRE'));
  lines.push(sep('='));

  if (order.isRush) {
    lines.push('', sep('*'), center('*** RUSH ORDER ***'), sep('*'));
  }

  lines.push('', `Order #: ${orderId.slice(-6).toUpperCase()}`);
  lines.push(`Date: ${new Date().toLocaleString()}`);
  lines.push(`Type: ${(order.orderType || 'pickup').toUpperCase()}`);
  lines.push('', sep('-'), 'CUSTOMER INFO', sep('-'));
  lines.push(`Name: ${order.customer?.name || 'N/A'}`);
  lines.push(`Phone: ${order.customer?.phone || 'N/A'}`);
  if (order.orderType === 'delivery' && order.deliveryAddress) {
    lines.push(`Deliver to: ${order.deliveryAddress}`);
  }

  lines.push('', sep('-'), 'ORDER ITEMS', sep('-'));
  (order.items || []).forEach((item, i) => {
    lines.push(`${i + 1}. ${item.name} x${item.quantity}`);
    lines.push(`   Size: ${item.size || 'Medium'} | Crust: ${item.crust || 'Classic'}`);
    if (item.toppings?.length) lines.push(`   Toppings: ${item.toppings.join(', ')}`);
    if (item.extraToppings?.length) lines.push(`   +Extra: ${item.extraToppings.join(', ')}`);
    if (item.specialInstructions) lines.push(`   NOTE: ${item.specialInstructions}`);
    lines.push(lr('   ', `$${(item.lineTotal || 0).toFixed(2)}`), '');
  });

  if (order.specialInstructions) {
    lines.push(sep('-'), `INSTRUCTIONS: ${order.specialInstructions}`, '');
  }

  lines.push(sep('-'));
  lines.push(lr('Subtotal:', `$${(order.subtotal || 0).toFixed(2)}`));
  if (order.discount > 0) {
    lines.push(lr(`Discount (${order.pointsRedeemed} pts):`, `-$${order.discount.toFixed(2)}`));
  }
  lines.push(lr('Tax:', `$${(order.tax || 0).toFixed(2)}`));
  if (order.deliveryFee > 0) lines.push(lr('Delivery:', `$${order.deliveryFee.toFixed(2)}`));
  lines.push(sep('='), lr('TOTAL:', `$${(order.total || 0).toFixed(2)}`), sep('='));
  lines.push('', center('Thank you!'), '', '', '');

  return lines.join('\n');
}

// ─── Firestore Trigger: Auto-print on new order ─────────────────────────────
exports.onOrderCreated = functions.firestore
  .document('orders/{orderId}')
  .onCreate(async (snap, context) => {
    const order = snap.data();
    const orderId = context.params.orderId;

    try {
      const config = await getPrinterConfig();
      if (!config || !config.enabled || !config.printNodeApiKey || !config.printerId) {
        console.log('Printing disabled or not configured. Skipping auto-print.');
        return;
      }

      const content = formatReceipt(order, orderId);

      const jobRef = await db.collection('printJobs').add({
        orderId,
        status: 'pending',
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        attempts: 0,
        errorMessage: null,
      });

      let lastError = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          await jobRef.update({ attempts: attempt });

          const response = await axios.post(
            `${PRINTNODE_API}/printjobs`,
            {
              printerId: parseInt(config.printerId, 10),
              title: `Order #${orderId.slice(-6).toUpperCase()}`,
              contentType: 'raw_base64',
              content: Buffer.from(content).toString('base64'),
              source: 'Pizza Fire Kitchen',
            },
            {
              headers: { Authorization: `Basic ${Buffer.from(config.printNodeApiKey + ':').toString('base64')}` },
            }
          );

          await jobRef.update({ status: 'sent', printNodeJobId: response.data });
          await snap.ref.update({ printJobId: jobRef.id });
          console.log(`Order ${orderId} printed successfully.`);
          return;
        } catch (err) {
          lastError = err;
          console.error(`Print attempt ${attempt} failed:`, err.message);
          if (attempt < 3) await new Promise((r) => setTimeout(r, 2000 * attempt));
        }
      }

      // All retries failed
      await jobRef.update({
        status: 'failed',
        errorMessage: lastError?.message || 'Unknown error',
      });

      // Send fallback email notification
      await sendFallbackEmail(order, orderId, lastError?.message);
    } catch (err) {
      console.error('Auto-print error:', err);
    }
  });

// ─── Callable: Send to Printer ───────────────────────────────────────────────
exports.sendToPrinter = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be signed in');

  const { orderId } = data;
  const orderSnap = await db.doc(`orders/${orderId}`).get();
  if (!orderSnap.exists) throw new functions.https.HttpsError('not-found', 'Order not found');

  const config = await getPrinterConfig();
  if (!config || !config.printNodeApiKey || !config.printerId) {
    throw new functions.https.HttpsError('failed-precondition', 'Printer not configured');
  }

  const order = orderSnap.data();
  const content = formatReceipt(order, orderId);

  try {
    const response = await axios.post(
      `${PRINTNODE_API}/printjobs`,
      {
        printerId: parseInt(config.printerId, 10),
        title: `Reprint - Order #${orderId.slice(-6).toUpperCase()}`,
        contentType: 'raw_base64',
        content: Buffer.from(content).toString('base64'),
        source: 'Pizza Fire Kitchen',
      },
      {
        headers: { Authorization: `Basic ${Buffer.from(config.printNodeApiKey + ':').toString('base64')}` },
      }
    );

    await db.collection('printJobs').add({
      orderId,
      status: 'sent',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      attempts: 1,
      printNodeJobId: response.data,
      isReprint: true,
    });

    return { success: true };
  } catch (err) {
    throw new functions.https.HttpsError('internal', err.message);
  }
});

// ─── Callable: Calculate and award points ────────────────────────────────────
exports.calculateAndAwardPoints = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be signed in');

  const { orderId } = data;
  const orderSnap = await db.doc(`orders/${orderId}`).get();
  if (!orderSnap.exists) throw new functions.https.HttpsError('not-found', 'Order not found');

  const order = orderSnap.data();
  const userId = order.userId;
  const points = Math.floor(order.total || 0);

  if (points <= 0) return { awarded: 0 };

  const userRef = db.doc(`users/${userId}`);
  await userRef.update({
    pointsBalance: admin.firestore.FieldValue.increment(points),
    totalPointsEarned: admin.firestore.FieldValue.increment(points),
  });

  await db.collection('pointsHistory').add({
    userId,
    amount: points,
    type: 'earned',
    orderId,
    description: `Earned ${points} points for order #${orderId.slice(-6).toUpperCase()}`,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { awarded: points };
});

// ─── Callable: Redeem points ─────────────────────────────────────────────────
exports.redeemPoints = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Must be signed in');

  const { points, orderId } = data;
  const userId = context.auth.uid;

  if (!points || points <= 0 || points % 100 !== 0) {
    throw new functions.https.HttpsError('invalid-argument', 'Points must be a positive multiple of 100');
  }

  const userRef = db.doc(`users/${userId}`);
  const userSnap = await userRef.get();
  const balance = userSnap.data()?.pointsBalance || 0;

  if (points > balance) {
    throw new functions.https.HttpsError('failed-precondition', 'Insufficient points');
  }

  await userRef.update({
    pointsBalance: admin.firestore.FieldValue.increment(-points),
    totalPointsRedeemed: admin.firestore.FieldValue.increment(points),
  });

  await db.collection('pointsHistory').add({
    userId,
    amount: -points,
    type: 'redeemed',
    orderId: orderId || null,
    description: `Redeemed ${points} points for $${(points / 10).toFixed(2)} discount`,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { success: true, discount: points / 10 };
});

// ─── Webhook: PrintNode status updates ───────────────────────────────────────
exports.handlePrinterWebhook = functions.https.onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).send('Method not allowed');
    return;
  }

  try {
    const { printJobId, state } = req.body;
    if (printJobId && state) {
      // Find matching print job by PrintNode job ID
      const snap = await db.collection('printJobs')
        .where('printNodeJobId', '==', printJobId)
        .limit(1)
        .get();

      if (!snap.empty) {
        const jobDoc = snap.docs[0];
        await jobDoc.ref.update({
          printNodeState: state,
          lastWebhookUpdate: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
    }
    res.status(200).json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Helper: Fallback email notification ─────────────────────────────────────
async function sendFallbackEmail(order, orderId, errorMsg) {
  const adminEmail = process.env.ADMIN_EMAIL || functions.config().app?.admin_email;
  if (!adminEmail) {
    console.log('No admin email configured for fallback notifications');
    return;
  }

  try {
    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER || functions.config().smtp?.user,
        pass: process.env.SMTP_PASS || functions.config().smtp?.pass,
      },
    });

    const items = (order.items || [])
      .map((i) => `  - ${i.name} x${i.quantity} (${i.size}, ${i.crust})`)
      .join('\n');

    await transporter.sendMail({
      from: '"Pizza Fire Kitchen" <noreply@pizzafirekitchen.com>',
      to: adminEmail,
      subject: `[PRINT FAILED] Order #${orderId.slice(-6).toUpperCase()}${order.isRush ? ' - RUSH' : ''}`,
      text: [
        `PRINTER FAILED - Manual action required!`,
        ``,
        `Order #: ${orderId.slice(-6).toUpperCase()}`,
        `Customer: ${order.customer?.name} (${order.customer?.phone})`,
        `Type: ${order.orderType}`,
        order.isRush ? '*** RUSH ORDER ***' : '',
        ``,
        `Items:`,
        items,
        ``,
        `Total: $${(order.total || 0).toFixed(2)}`,
        ``,
        `Error: ${errorMsg || 'Unknown'}`,
        ``,
        `Please manually prepare this order.`,
      ].filter(Boolean).join('\n'),
    });

    console.log(`Fallback email sent for order ${orderId}`);
  } catch (err) {
    console.error('Failed to send fallback email:', err);
  }
}
