const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");

exports.index = asyncHandler(async (req, res) => {
  const category = String(req.query.category || "").trim();
  const filter = { active: true };
  if (category) filter.category = category;
  const [products, categories] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).lean(),
    Product.distinct("category", { active: true }),
  ]);
  res.render("pages/shop/index", { title: category || "Shop", products, categories, selectedCategory: category });
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

exports.searchPage = asyncHandler(async (req, res) => {
  const query = String(req.query.q || "").trim().slice(0, 100);
  const products = query
    ? await Product.find({ active: true, name: { $regex: escapeRegex(query), $options: "i" } }).sort({ name: 1 }).limit(48).lean()
    : [];
  res.render("pages/search", { title: query ? `Search: ${query}` : "Search", query, products });
});

exports.searchResults = asyncHandler(async (req, res) => {
  const query = String(req.query.q || "").trim().slice(0, 100);
  if (!query) return res.json({ products: [] });
  const products = await Product.find({ active: true, name: { $regex: escapeRegex(query), $options: "i" } })
    .select("name slug category price image")
    .sort({ name: 1 })
    .limit(10)
    .lean();
  res.json({ products });
});

exports.productDetails = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, active: true }).lean();
  if (!product) return res.status(404).render("pages/error", { title: "Product not found", message: "We couldn't find that product." });
  res.render("pages/shop/product", { title: product.name, product });
});