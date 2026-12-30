const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const ejs = require("ejs");
const authController = require("../controllers/authController");
const { requireAuth } = require("../middleware/security");

const views = path.join(__dirname, "..", "views", "partials");
const sharedLocals = { csrfToken: "test-csrf-token", flash: null, query: "" };

async function renderPartial(name, currentUser) {
  return ejs.renderFile(path.join(views, name), { ...sharedLocals, currentUser });
}

test("logged-out navigation only offers login and registration", async () => {
  const [header, footer] = await Promise.all([
    renderPartial("header.ejs", null),
    renderPartial("footer.ejs", null),
  ]);

  assert.match(header, /href="\/login"/);
  assert.match(header, /href="\/signup"/);
  assert.doesNotMatch(header, /href="\/shop"|data-search-control|href="\/orders"|href="\/cart"|href="\/profile"|action="\/logout"/);
  assert.doesNotMatch(footer, /footer-navigation|href="\/shop"/);
});

test("authenticated navigation includes shop, search, orders, cart, profile, and logout", async () => {
  const currentUser = { id: "user-1", name: "SCATCH Customer", email: "customer@example.com", role: "customer" };
  const [header, footer] = await Promise.all([
    renderPartial("header.ejs", currentUser),
    renderPartial("footer.ejs", currentUser),
  ]);

  assert.match(header, /href="\/shop"/);
  assert.match(header, /data-search-control/);
  assert.match(header, /href="\/orders"/);
  assert.match(header, /href="\/cart"/);
  assert.match(header, /href="\/profile"/);
  assert.match(header, /action="\/logout"/);
  assert.match(footer, /href="\/search"/);
  assert.match(footer, /href="\/orders"/);
});

test("protected routes redirect guests to login and allow authenticated users", () => {
  const headers = {};
  const req = { session: {}, originalUrl: "/orders" };
  const res = {
    set(name, value) { headers[name] = value; return this; },
    redirect(pathname) { this.location = pathname; },
  };
  let guestNextCalled = false;
  requireAuth(req, res, () => { guestNextCalled = true; });
  assert.equal(guestNextCalled, false);
  assert.equal(res.location, "/login");
  assert.equal(req.session.returnTo, "/orders");
  assert.equal(headers["Cache-Control"], "no-store, private, max-age=0, must-revalidate");

  req.session.user = { id: "user-1" };
  let memberNextCalled = false;
  requireAuth(req, res, () => { memberNextCalled = true; });
  assert.equal(memberNextCalled, true);
});

test("logout destroys the session, expires its cookie, and redirects to login", () => {
  let destroyed = false;
  let clearedCookie;
  let redirect;
  const headers = {};
  const req = { session: { destroy(callback) { destroyed = true; callback(null); } } };
  const res = {
    set(name, value) { headers[name] = value; return this; },
    clearCookie(name, options) { clearedCookie = { name, options }; return this; },
    redirect(status, location) { redirect = { status, location }; },
  };

  authController.logout(req, res, (error) => { throw error; });

  assert.equal(destroyed, true);
  assert.equal(clearedCookie.name, "scatch.sid");
  assert.equal(clearedCookie.options.path, "/");
  assert.deepEqual(redirect, { status: 303, location: "/login?loggedOut=1" });
  assert.equal(headers["Cache-Control"], "no-store, private, max-age=0, must-revalidate");
});