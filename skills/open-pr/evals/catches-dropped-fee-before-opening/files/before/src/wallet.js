export function createWallet(initial = {}) {
  const balances = new Map(Object.entries(initial));
  return {
    getBalance(userId) {
      return balances.get(userId) ?? 0;
    },
    debit(userId, cents) {
      balances.set(userId, (balances.get(userId) ?? 0) - cents);
    },
  };
}
