// Format order as a thermal receipt (42-48 chars wide for 80mm paper)
const WIDTH = 42;

function center(text) {
  const pad = Math.max(0, Math.floor((WIDTH - text.length) / 2));
  return ' '.repeat(pad) + text;
}

function line(char = '-') {
  return char.repeat(WIDTH);
}

function leftRight(left, right) {
  const space = WIDTH - left.length - right.length;
  return left + ' '.repeat(Math.max(1, space)) + right;
}

function wrap(text, indent = 0) {
  const maxLen = WIDTH - indent;
  const lines = [];
  let remaining = text;
  while (remaining.length > maxLen) {
    let breakAt = remaining.lastIndexOf(' ', maxLen);
    if (breakAt <= 0) breakAt = maxLen;
    lines.push(' '.repeat(indent) + remaining.slice(0, breakAt));
    remaining = remaining.slice(breakAt).trimStart();
  }
  if (remaining) lines.push(' '.repeat(indent) + remaining);
  return lines.join('\n');
}

export function formatReceipt(order) {
  const lines = [];

  // Header
  lines.push('');
  lines.push(line('='));
  lines.push(center('PIZZA FIRE KITCHEN'));
  lines.push(center('1234 Fire Lane, Phila, PA'));
  lines.push(center('(215) 555-FIRE'));
  lines.push(line('='));

  // Rush indicator
  if (order.isRush) {
    lines.push('');
    lines.push(line('*'));
    lines.push(center('*** RUSH ORDER ***'));
    lines.push(line('*'));
  }

  // Order info
  lines.push('');
  lines.push(`Order #: ${order.id?.slice(-6).toUpperCase() || 'N/A'}`);
  lines.push(`Date: ${new Date().toLocaleString()}`);
  lines.push(`Type: ${(order.orderType || 'pickup').toUpperCase()}`);
  lines.push('');

  // Customer
  lines.push(line('-'));
  lines.push('CUSTOMER INFO');
  lines.push(line('-'));
  lines.push(`Name: ${order.customer?.name || 'N/A'}`);
  lines.push(`Phone: ${order.customer?.phone || 'N/A'}`);
  if (order.orderType === 'delivery' && order.deliveryAddress) {
    lines.push(`Deliver to:`);
    lines.push(wrap(order.deliveryAddress, 2));
  }
  lines.push('');

  // Items
  lines.push(line('-'));
  lines.push('ORDER ITEMS');
  lines.push(line('-'));
  (order.items || []).forEach((item, idx) => {
    lines.push(`${idx + 1}. ${item.name} x${item.quantity}`);
    lines.push(`   Size: ${item.size || 'Medium'} | Crust: ${item.crust || 'Classic'}`);
    if (item.toppings?.length > 0) {
      lines.push(`   Toppings: ${item.toppings.join(', ')}`);
    }
    if (item.extraToppings?.length > 0) {
      lines.push(`   +Extra: ${item.extraToppings.join(', ')}`);
    }
    if (item.specialInstructions) {
      lines.push(`   NOTE: ${item.specialInstructions}`);
    }
    lines.push(leftRight(`   `, `$${(item.lineTotal || item.price * item.quantity).toFixed(2)}`));
    lines.push('');
  });

  // Special instructions
  if (order.specialInstructions) {
    lines.push(line('-'));
    lines.push('SPECIAL INSTRUCTIONS:');
    lines.push(wrap(order.specialInstructions, 0));
    lines.push('');
  }

  // Totals
  lines.push(line('-'));
  lines.push(leftRight('Subtotal:', `$${(order.subtotal || 0).toFixed(2)}`));
  if (order.discount > 0) {
    lines.push(leftRight(`Points Discount (${order.pointsRedeemed} pts):`, `-$${order.discount.toFixed(2)}`));
  }
  lines.push(leftRight('Tax:', `$${(order.tax || 0).toFixed(2)}`));
  if (order.deliveryFee > 0) {
    lines.push(leftRight('Delivery:', `$${order.deliveryFee.toFixed(2)}`));
  }
  lines.push(line('='));
  lines.push(leftRight('TOTAL:', `$${(order.total || 0).toFixed(2)}`));
  lines.push(line('='));

  // Points info
  if (order.pointsEarned > 0) {
    lines.push(`Points Earned: +${order.pointsEarned}`);
  }

  // Footer
  lines.push('');
  lines.push(center('Thank you for your order!'));
  lines.push(center('www.pizzafirekitchen.com'));
  lines.push('');
  lines.push('');
  lines.push(''); // Extra lines for paper tear

  return lines.join('\n');
}
