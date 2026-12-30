const crypto = require("crypto");
const Product = require("../models/Product");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

function setFlash(req, type, message) {
  req.session.flash = { type, message };
}

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => error ? reject(error) : resolve());
  });
}

async function establishSession(req, user) {
  const guestCart = req.session.guestCart || [];
  await regenerateSession(req);
  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  req.session.guestCart = guestCart;
  await mergeGuestCart(req, user);
}

async function mergeGuestCart(req, user) {
  const guestCart = req.session.guestCart || [];
  const ids = guestCart.map((item) => item.productId).filter((id) => /^[a-f\d]{24}$/i.test(id));
  const products = await Product.find({ _id: { $in: ids }, active: true });
  for (const guestItem of guestCart) {
    const product = products.find((entry) => entry.id === guestItem.productId);
    if (!product || !Number.isInteger(guestItem.quantity)) continue;
    const existing = user.cart.find((item) => item.product.toString() === product.id);
    const quantity = Math.min(99, product.stock, (existing?.quantity || 0) + guestItem.quantity);
    if (existing) existing.quantity = quantity;
    else if (quantity > 0) user.cart.push({ product: product.id, quantity });
  }
  if (guestCart.length) await user.save();
  delete req.session.guestCart;
}

exports.showLogin = (req, res) => {
  if (req.query.loggedOut === "1") {
    res.locals.flash = { type: "success", message: "You have been logged out successfully." };
  }
  res.render("pages/auth/login", { title: "Log in" });
};
exports.showSignup = (req, res) => res.render("pages/auth/signup", { title: "Create account" });
exports.showProfile = (req, res) => res.render("pages/profile", { title: "Your profile" });

exports.signup = asyncHandler(async (req, res) => {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = req.body.password || "";
  if (!name || name.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 8 || password.length > 128) {
    setFlash(req, "danger", "Enter a name, valid email, and password with at least 8 characters.");
    return res.redirect("/signup");
  }
  if (password !== req.body.confirmPassword) {
    setFlash(req, "danger", "Your passwords don't match.");
    return res.redirect("/signup");
  }
  if (await User.exists({ email })) {
    setFlash(req, "danger", "An account with that email already exists.");
    return res.redirect("/signup");
  }
  let user;
  try {
    user = await User.create({ name, email, password });
  } catch (error) {
    if (error.code !== 11000) throw error;
    setFlash(req, "danger", "An account with that email already exists.");
    return res.redirect("/signup");
  }
  await establishSession(req, user);
  setFlash(req, "success", "Your SCATCH account is ready.");
  res.redirect("/shop");
});

exports.login = asyncHandler(async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = req.body.password || "";
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    setFlash(req, "danger", "Email or password is incorrect.");
    return res.redirect("/login");
  }
  await establishSession(req, user);
  setFlash(req, "success", `Welcome back, ${user.name.split(" ")[0]}.`);
  res.redirect("/shop");
});

exports.logout = (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.set("Cache-Control", "no-store, private, max-age=0, must-revalidate");
    res.set("Pragma", "no-cache");
    res.set("Expires", "0");
    res.clearCookie("scatch.sid", { path: "/", httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
    res.redirect(303, "/login?loggedOut=1");
  });
};