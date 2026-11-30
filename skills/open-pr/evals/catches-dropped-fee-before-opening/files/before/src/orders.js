import { feeCents } from './fees.js';

export function placeOrder({ userId, items }, { wallet, inventory }) {
  const totalCents = items.reduce((sum, i) => sum + i.priceCents * i.qty, 0);
  const fee = feeCents(totalCents);
  const due = totalCents + fee;

  const reservation = inventory.reserve(items);
  if (!reservation.ok) return { ok: false, error: `Out of stock: ${reservation.sku}` };

  if (wallet.getBalance(userId) < due) {
    inventory.release(reservation.id);
    return { ok: false, error: 'Insufficient balance' };
  }

  wallet.debit(userId, due);
  return { ok: true, totalCents, feeCents: fee, chargedCents: due };
}
