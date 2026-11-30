export const FEE_RATE = 0.025;

// Platform fee: a share of the order total, rounded to the nearest cent.
export function feeCents(totalCents, rate = FEE_RATE) {
  return Math.round(totalCents * rate);
}
