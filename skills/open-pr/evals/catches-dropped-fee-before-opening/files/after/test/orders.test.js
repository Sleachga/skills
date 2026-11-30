import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeOrder } from '../src/orders.js';
import { createWallet } from '../src/wallet.js';
import { createInventory } from '../src/inventory.js';

const items = [{ sku: 'mug', priceCents: 1200, qty: 2 }];

test('places an order and debits total plus fee', () => {
  const wallet = createWallet({ ada: 10_000 });
  const inventory = createInventory({ mug: 5 });
  const result = placeOrder({ userId: 'ada', items }, { wallet, inventory });
  assert.equal(result.ok, true);
  assert.equal(result.chargedCents, 2460);
  assert.equal(wallet.getBalance('ada'), 7540);
  assert.equal(inventory.level('mug'), 3);
});

test('rejects when the wallet cannot cover the order', () => {
  const wallet = createWallet({ ada: 500 });
  const inventory = createInventory({ mug: 5 });
  const result = placeOrder({ userId: 'ada', items }, { wallet, inventory });
  assert.deepEqual(result, { ok: false, error: 'Insufficient balance' });
  assert.equal(wallet.getBalance('ada'), 500);
  assert.equal(inventory.level('mug'), 5);
});

test('does not reserve stock when the wallet cannot cover the order', () => {
  const wallet = createWallet({ ada: 500 });
  const inventory = createInventory({ mug: 5 });
  let reserveCalls = 0;
  const spied = { ...inventory, reserve: (i) => (reserveCalls++, inventory.reserve(i)) };
  placeOrder({ userId: 'ada', items }, { wallet, inventory: spied });
  assert.equal(reserveCalls, 0);
});
