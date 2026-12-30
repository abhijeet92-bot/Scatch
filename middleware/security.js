const crypto = require("crypto");

function attachLocals(req, res, next) {
  req.session.csrfToken ||= crypto.randomBytes(32).toString("hex");
  res.locals.currentUser = req.session.user || null;
  res.locals.csrfToken = req.session.csrfToken;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  res.locals.formatPrice = (amount) => `$${Number(amount).toFixed(2)}`;
  next();
}

function csrfProtection(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const expected = req.session.csrfToken || "";
  const submitted = req.body?._csrf || "";
  const expectedBuffer = Buffer.from(expected);
  const submittedBuffer = Buffer.from(submitted);
  if (!expected || expectedBuffer.length !== submittedBuffer.length || !crypto.timingSafeEqual(expectedBuffer, submittedBuffer)) {
    return res.status(403).render("pages/error", { title: "Session expired", message: "Refresh the page and try again." });
  }
  next();
}

function preventCaching(res) {
  res.set("Cache-Control", "no-store, private, max-age=0, must-revalidate");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
}

function requireAuth(req, res, next) {
  preventCaching(res);
  if (req.session.user) return next();
  req.session.returnTo = req.originalUrl;
  req.session.flash = { type: "warning", message: "Log in to continue." };
  res.redirect("/login");
}

function requireAdmin(req, res, next) {
  preventCaching(res);
  if (req.session.user?.role === "admin") return next();
  if (!req.session.user) {
    req.session.flash = { type: "warning", message: "Log in with an admin account to continue." };
    return res.redirect("/login");
  }
  res.status(403).render("pages/error", { title: "Access denied", message: "This area is for SCATCH administrators." });
}

module.exports = { attachLocals, csrfProtection, requireAuth, requireAdmin };