import axios from 'axios';
import { doc, getDoc, addDoc, collection, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { formatReceipt } from './formatReceipt';

const PRINTNODE_API = 'https://api.printnode.com';

function getAuthHeader(apiKey) {
  return { Authorization: `Basic ${btoa(apiKey + ':')}` };
}

export async function fetchPrinters(apiKey) {
  try {
    const response = await axios.get(`${PRINTNODE_API}/printers`, {
      headers: getAuthHeader(apiKey),
    });
    return {
      success: true,
      printers: response.data.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        state: p.state,
        computer: p.computer?.name || 'Unknown',
      })),
    };
  } catch (err) {
    return {
      success: false,
      error: err.response?.status === 401 ? 'Invalid API key' : 'Failed to fetch printers',
    };
  }
}

export async function testPrint(apiKey, printerId) {
  try {
    const content = [
      '================================',
      '     PIZZA FIRE KITCHEN',
      '       TEST PRINT',
      '================================',
      '',
      `Date: ${new Date().toLocaleString()}`,
      '',
      'If you can read this, your',
      'printer is working correctly!',
      '',
      '================================',
      '    Printer setup complete.',
      '================================',
      '',
      '',
      '',
    ].join('\n');

    const response = await axios.post(
      `${PRINTNODE_API}/printjobs`,
      {
        printerId: parseInt(printerId, 10),
        title: 'Pizza Fire Kitchen - Test Print',
        contentType: 'raw_base64',
        content: btoa(content),
        source: 'Pizza Fire Kitchen',
      },
      { headers: getAuthHeader(apiKey) }
    );

    return { success: true, jobId: response.data };
  } catch (err) {
    return {
      success: false,
      error: err.response?.data?.message || 'Test print failed',
    };
  }
}

export async function sendToPrinter(order) {
  try {
    // Load printer config from Firestore
    const configSnap = await getDoc(doc(db, 'printerConfig', 'default'));
    if (!configSnap.exists()) {
      return { success: false, error: 'Printer not configured' };
    }
    const config = configSnap.data();

    if (!config.enabled) {
      return { success: false, error: 'Printing is disabled' };
    }
    if (!config.printNodeApiKey || !config.printerId) {
      return { success: false, error: 'Printer configuration incomplete' };
    }

    // Format the receipt
    const content = formatReceipt(order);

    // Create print job record
    const jobRef = await addDoc(collection(db, 'printJobs'), {
      orderId: order.id,
      status: 'pending',
      timestamp: serverTimestamp(),
      attempts: 0,
      errorMessage: null,
    });

    // Send to PrintNode with retries
    let lastError = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        await updateDoc(jobRef, { attempts: attempt, status: attempt > 1 ? 'retrying' : 'pending' });

        const response = await axios.post(
          `${PRINTNODE_API}/printjobs`,
          {
            printerId: parseInt(config.printerId, 10),
            title: `Order #${order.id.slice(-6).toUpperCase()}`,
            contentType: 'raw_base64',
            content: btoa(content),
            source: 'Pizza Fire Kitchen',
          },
          { headers: getAuthHeader(config.printNodeApiKey) }
        );

        // Success
        await updateDoc(jobRef, {
          status: 'sent',
          printNodeJobId: response.data,
        });

        // Update order with print job ID
        if (order.id) {
          await updateDoc(doc(db, 'orders', order.id), { printJobId: jobRef.id });
        }

        return { success: true, jobId: jobRef.id };
      } catch (err) {
        lastError = err;
        if (attempt < 3) {
          await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
        }
      }
    }

    // All attempts failed
    await updateDoc(jobRef, {
      status: 'failed',
      errorMessage: lastError?.response?.data?.message || lastError?.message || 'Unknown error',
    });

    return { success: false, error: 'Print failed after 3 attempts', jobId: jobRef.id };
  } catch (err) {
    console.error('Print error:', err);
    return { success: false, error: err.message };
  }
}
