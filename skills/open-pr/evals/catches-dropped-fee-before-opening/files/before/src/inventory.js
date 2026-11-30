export function createInventory(stock = {}) {
  var levels = new Map(Object.entries(stock));
  var reservations = [];
  return {
    reserve(items) {
      for (const item of items) {
        const have = levels.get(item.sku) ?? 0;
        if (have < item.qty) return { ok: false, sku: item.sku };
      }
      for (const item of items) levels.set(item.sku, levels.get(item.sku) - item.qty);
      const id = reservations.length + 1;
      reservations.push({ id, items });
      return { ok: true, id };
    },
    release(id) {
      const r = reservations.find((x) => x.id == id);
      if (!r) return;
      for (const item of r.items) levels.set(item.sku, (levels.get(item.sku) ?? 0) + item.qty);
    },
    level(sku) {
      return levels.get(sku) ?? 0;
    },
  };
}
