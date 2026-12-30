function priceToCents(price) {
  const value = Number(price);
  if (!Number.isFinite(value) || value < 0) throw new RangeError("Price must be a non-negative number.");
  return Math.round((value + Number.EPSILON) * 100);
}

function isValidQuantity(quantity, maximum = 99) {
  const value = typeof quantity === "string" && quantity.trim() === "" ? NaN : Number(quantity);
  return Number.isInteger(value) && value >= 1 && value <= Math.min(99, maximum);
}

function calculateCartTotals(items) {
  return items.reduce((totals, item) => {
    const price = item.product?.price ?? item.price;
    const unitPriceCents = priceToCents(price);
    totals.itemCount += item.quantity;
    totals.subtotalCents += unitPriceCents * item.quantity;
    return totals;
  }, { itemCount: 0, subtotalCents: 0 });
}

module.exports = { calculateCartTotals, isValidQuantity, priceToCents };