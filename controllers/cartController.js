const mongoose = require("mongoose");
const Product = require("../models/Product");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { calculateCartTotals, isValidQuantity } = require("../utils/cartMath");

function isValidId(id) {
  return mongoose.isValidObjectId(id);
}

async function getCart(req) {
  if (req.session.user) {
    const user = await User.findById(req.session.user.id).populate("cart.product");
    return (user?.cart || []).filter((item) => item.product?.active).map((item) => ({ product: item.product, quantity: item.quantity }));
  }
  const guestCart = req.session.guestCart || [];
  const products = await Product.find({ _id: { $in: guestCart.map((item) => item.productId) }, active: true });
  return guestCart.map((item) => ({ product: products.find((product) => product.id === item.productId), quantity: item.quantity })).filter((item) => item.product);
}

exports.show = asyncHandler(async (req, res) => {
  const items = await getCart(req);
  const totals = calculateCartTotals(items);
  res.render("pages/cart/index", { title: "Your bag", items, total: totals.subtotalCents / 100, itemCount: totals.itemCount });
});

exports.add = asyncHandler(async (req, res) => {
  const product = isValidId(req.params.productId) ? await Product.findOne({ _id: req.params.productId, active: true }) : null;
  if (!product || product.stock < 1) {
    req.session.flash = { type: "warning", message: "That item is unavailable right now." };
    return res.redirect("/shop");
  }
  const quantity = Math.max(1, Math.min(99, Number.parseInt(req.body.quantity, 10) || 1));
  if (req.session.user) {
    const user = await User.findById(req.session.user.id);
    const item = user.cart.find((entry) => entry.product.toString() === product.id);
    if (item) item.quantity = Math.min(product.stock, 99, item.quantity + quantity);
    else user.cart.push({ product: product.id, quantity: Math.min(product.stock, quantity) });
    await user.save();
  } else {
    req.session.guestCart ||= [];
    const item = req.session.guestCart.find((entry) => entry.productId === product.id);
    if (item) item.quantity = Math.min(product.stock, 99, item.quantity + quantity);
    else req.session.guestCart.push({ productId: product.id, quantity: Math.min(product.stock, quantity) });
  }
  req.session.flash = { type: "success", message: "Added to your bag." };
  res.redirect("/cart");
});

exports.update = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.productId)) return res.redirect("/cart");
  const quantity = req.body.quantity;
  if (!isValidQuantity(quantity)) {
    req.session.flash = { type: "danger", message: "Choose a quantity between 1 and 99." };
    return res.redirect("/cart");
  }
  const product = await Product.findOne({ _id: req.params.productId, active: true }).select("stock name");
  if (!product || quantity > product.stock) {
    req.session.flash = { type: "warning", message: product ? `Only ${product.stock} ${product.name} available.` : "That item is no longer available." };
    return res.redirect("/cart");
  }
  if (req.session.user) {
    const user = await User.findById(req.session.user.id);
    const item = user.cart.find((entry) => entry.product.toString() === req.params.productId);
    if (item) {
      item.quantity = Number(quantity);
      await user.save();
    }
  } else {
    const guestCart = req.session.guestCart || [];
    const item = guestCart.find((entry) => entry.productId === req.params.productId);
    if (item) item.quantity = Number(quantity);
  }
  res.redirect("/cart");
});

exports.remove = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.productId)) return res.redirect("/cart");
  if (req.session.user) {
    const user = await User.findById(req.session.user.id);
    if (user) {
      user.cart.pull({ product: req.params.productId });
      await user.save();
    }
  } else {
    req.session.guestCart = (req.session.guestCart || []).filter((item) => item.productId !== req.params.productId);
  }
  req.session.flash = { type: "success", message: "Removed from your bag." };
  res.redirect("/cart");
});

exports.showWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.session.user.id).populate("wishlist").lean();
  res.render("pages/shop/wishlist", { title: "Wishlist", products: user?.wishlist || [] });
});

exports.toggleWishlist = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.productId)) return res.redirect("/shop");
  const [user, product] = await Promise.all([
    User.findById(req.session.user.id),
    Product.findOne({ _id: req.params.productId, active: true }),
  ]);
  if (!user || !product) return res.redirect("/shop");
  const exists = user.wishlist.some((id) => id.toString() === product.id);
  if (exists) user.wishlist.pull(product.id);
  else user.wishlist.push(product.id);
  await user.save();
  req.session.flash = { type: "success", message: exists ? "Removed from your wishlist." : "Saved to your wishlist." };
  const referer = req.get("referer");
  let destination = "/shop";
  if (referer) {
    try {
      const url = new URL(referer);
      if (url.origin === `${req.protocol}://${req.get("host")}`) destination = `${url.pathname}${url.search}`;
    } catch {
      destination = "/shop";
    }
  }
  res.redirect(destination);
});
