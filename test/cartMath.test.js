const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateCartTotals, isValidQuantity } = require("../utils/cartMath");

test("increasing quantity raises the item count and subtotal", () => {
  const one = calculateCartTotals([{ price: 12.5, quantity: 1 }]);
  const two = calculateCartTotals([{ price: 12.5, quantity: 2 }]);
  assert.deepEqual(one, { itemCount: 1, subtotalCents: 1250 });
  assert.deepEqual(two, { itemCount: 2, subtotalCents: 2500 });
});

test("decreasing quantity lowers the item count and subtotal", () => {
  const two = calculateCartTotals([{ price: 12.5, quantity: 2 }]);
  const one = calculateCartTotals([{ price: 12.5, quantity: 1 }]);
  assert.equal(two.subtotalCents - one.subtotalCents, 1250);
  assert.equal(two.itemCount - one.itemCount, 1);
});

test("removing one of several products recalculates totals using decimal prices", () => {
  const items = [{ price: 0.1, quantity: 3 }, { price: 0.2, quantity: 4 }];
  const fullCart = calculateCartTotals(items);
  const remainingCart = calculateCartTotals(items.filter((item) => item.price !== 0.1));
  assert.deepEqual(fullCart, { itemCount: 7, subtotalCents: 110 });
  assert.deepEqual(remainingCart, { itemCount: 4, subtotalCents: 80 });
});

test("checkout order snapshots use their price when product is an unpopulated Mongo ID", () => {
  const totals = calculateCartTotals([{ product: "65a123456789012345678901", price: 1.25, quantity: 2 }]);
  assert.deepEqual(totals, { itemCount: 2, subtotalCents: 250 });
});

test("quantity updates require at least one and respect the stock limit", () => {
  assert.equal(isValidQuantity("1", 5), true);
  assert.equal(isValidQuantity("5", 5), true);
  assert.equal(isValidQuantity("0", 5), false);
  assert.equal(isValidQuantity("6", 5), false);
  assert.equal(isValidQuantity("1.5", 5), false);
});