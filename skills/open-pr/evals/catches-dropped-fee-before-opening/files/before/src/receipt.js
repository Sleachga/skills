import { feeCents } from './fees.js';

export function receiptLines(totalCents) {
  const fee = feeCents(totalCents);
  return [
    `Subtotal: ${money(totalCents)}`,
    `Fee (2.5%): ${money(fee)}`,
    `Total: ${money(totalCents + fee)}`,
  ];
}

function money(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}
