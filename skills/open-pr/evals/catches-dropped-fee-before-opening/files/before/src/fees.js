// Platform fee: 2.5% of the order total, rounded to the nearest cent.
export function feeCents(totalCents) {
  return Math.round(totalCents * 0.025);
}
