const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

exports.dashboard = asyncHandler(async (req, res) => {
  const [products, orders, customerCount, orderCount, revenue] = await Promise.all([
    Product.find().sort({ createdAt: -1 }).lean(),
    Order.find().populate("user", "name email").sort({ createdAt: -1 }).limit(50).lean(),
    User.countDocuments({ role: "customer" }),
    Order.countDocuments(),
    Order.aggregate([{ $match: { status: { $ne: "cancelled" } } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
  ]);
  res.render("pages/admin/dashboard", {
    title: "Admin dashboard",
    products,
    orders,
    stats: { customerCount, orderCount, revenue: revenue[0]?.total || 0 },
  });
});

exports.createProduct = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  const description = String(req.body.description || "").trim();
  const category = String(req.body.category || "").trim();
  const image = String(req.body.image || "").trim();
  const price = Number(req.body.price);
  const stock = Number(req.body.stock);
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!name || name.length > 120 || !description || !category || !image || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
    req.session.flash = { type: "danger", message: "Complete every product field with a valid price and stock count." };
    return res.redirect("/admin");
  }
  if (!/^https?:\/\//i.test(image)) {
    req.session.flash = { type: "danger", message: "Product image must be an http or https URL." };
    return res.redirect("/admin");
  }
  const duplicate = await Product.exists({ slug });
  if (duplicate) {
    req.session.flash = { type: "danger", message: "A product with that name already exists." };
    return res.redirect("/admin");
  }
  await Product.create({ name, slug, description, category, image, price, stock });
  req.session.flash = { type: "success", message: "Product added to the shop." };
  res.redirect("/admin");
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
  if (!mongoose.isValidObjectId(req.params.orderId) || !statuses.includes(req.body.status)) {
    req.session.flash = { type: "danger", message: "Choose a valid order and status." };
    return res.redirect("/admin");
  }
  await Order.findByIdAndUpdate(req.params.orderId, { status: req.body.status }, { runValidators: true });
  req.session.flash = { type: "success", message: "Order status updated." };
  res.redirect("/admin");
});