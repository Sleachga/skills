// One place to answer "can this wallet pay for this order?", so the check can
// run before any stock is touched.
export function canAfford(balanceCents, totalCents) {
  return balanceCents >= totalCents;
}
