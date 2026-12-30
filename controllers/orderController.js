const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { calculateCartTotals } = require("../utils/cartMath");

exports.showCheckout = asyncHandler(async (req, res) => {
  const user = await User.findById(req.session.user.id).populate("cart.product");
  const items = (user?.cart || []).filter((item) => item.product?.active);
  if (!items.length) {
    req.session.flash = { type: "warning", message: "Your bag is empty." };
    return res.redirect("/cart");
  }
  const total = calculateCartTotals(items).subtotalCents / 100;
  res.render("pages/orders/checkout", { title: "Checkout", items, total });
});

exports.placeOrder = asyncHandler(async (req, res) => {
  const customerName = String(req.body.customerName || "").trim();
  const phone = String(req.body.phone || "").trim();
  const address = String(req.body.address || "").trim();
  const paymentMethod = req.body.paymentMethod;
  const phoneDigits = phone.replace(/\D/g, "");
  if (!customerName || customerName.length > 80 || !/^[0-9+()\-\s]{7,24}$/.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15 || !address || address.length > 500 || !["cod", "upi"].includes(paymentMethod)) {
    req.session.flash = { type: "danger", message: "Check your name, phone, address, and payment method." };
    return res.redirect("/checkout");
  }

  const user = await User.findById(req.session.user.id).populate("cart.product");
  const cartItems = (user?.cart || []).filter((item) => item.product?.active);
  if (!cartItems.length) {
    req.session.flash = { type: "warning", message: "Your bag is empty." };
    return res.redirect("/cart");
  }

  const decremented = [];
  for (const item of cartItems) {
    const result = await Product.updateOne(
      { _id: item.product.id, active: true, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
    );
    if (result.modifiedCount !== 1) {
      if (decremented.length) await Product.bulkWrite(decremented.map(({ id, quantity }) => ({ updateOne: { filter: { _id: id }, update: { $inc: { stock: quantity } } } })));
      req.session.flash = { type: "warning", message: `${item.product.name} no longer has enough stock. Please review your bag.` };
      return res.redirect("/cart");
    }
    decremented.push({ id: item.product.id, quantity: item.quantity });
  }

  const items = cartItems.map(({ product, quantity }) => ({
    product: product.id,
    name: product.name,
    image: product.image,
    price: product.price,
    quantity,
  }));
  const total = calculateCartTotals(items).subtotalCents / 100;
  let order;
  try {
    order = await Order.create({ user: user.id, items, customerName, phone, address, paymentMethod, total });
    user.cart = [];
    await user.save();
  } catch (error) {
    if (order) await Order.deleteOne({ _id: order.id });
    await Product.bulkWrite(decremented.map(({ id, quantity }) => ({ updateOne: { filter: { _id: id }, update: { $inc: { stock: quantity } } } })));
    throw error;
  }
  res.redirect(`/orders/${order.id}/confirmation`);
});

exports.confirmation = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.orderId)) return res.status(404).render("pages/error", { title: "Order not found", message: "We couldn't find that order." });
  const order = await Order.findOne({ _id: req.params.orderId, user: req.session.user.id }).lean();
  if (!order) return res.status(404).render("pages/error", { title: "Order not found", message: "We couldn't find that order." });
  res.render("pages/orders/confirmation", { title: "Order confirmed", order });
});

exports.history = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.session.user.id })
    .sort({ createdAt: -1, _id: -1 })
    .lean();
  res.render("pages/orders/history", { title: "Your orders", orders });
});