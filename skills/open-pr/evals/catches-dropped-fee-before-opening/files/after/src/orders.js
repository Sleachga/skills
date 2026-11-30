import { feeCents } from './fees.js';
import { canAfford } from './affordability.js';

export function placeOrder({ userId, items }, { wallet, inventory }) {
  const totalCents = items.reduce((sum, i) => sum + i.priceCents * i.qty, 0);

  // SHOP-212: check the balance before reserving, so a customer who cannot pay
  // never holds stock.
  if (!canAfford(wallet.getBalance(userId), totalCents)) {
    return { ok: false, error: 'Insufficient balance' };
  }

  const reservation = inventory.reserve(items);
  if (!reservation.ok) return { ok: false, error: `Out of stock: ${reservation.sku}` };

  const fee = feeCents(totalCents);
  const due = totalCents + fee;
  wallet.debit(userId, due);
  return { ok: true, totalCents, feeCents: fee, chargedCents: due };
}
