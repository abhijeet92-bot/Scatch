require("dotenv").config();

const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const path = require("path");
const connectDatabase = require("./config/database");
const { attachLocals, csrfProtection } = require("./middleware/security");
const routes = require("./routes");

const app = express();
const port = Number(process.env.PORT) || 3000;

if (process.env.NODE_ENV === "production" && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
  throw new Error("Production requires a SESSION_SECRET with at least 32 characters.");
}
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.disable("x-powered-by");
app.use(express.urlencoded({ extended: false, limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public"), {
  dotfiles: "deny",
  index: false,
}));
app.use(session({
  name: "scatch.sid",
  secret: process.env.SESSION_SECRET || "local-development-only-change-me-please",
  resave: false,
  saveUninitialized: false,
  rolling: true,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    collectionName: "sessions",
    ttl: 60 * 60 * 24 * 14,
  }),
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 1000 * 60 * 60 * 24 * 14,
  },
}));
app.use(attachLocals);
app.use(csrfProtection);
app.use("/", routes);
app.use((req, res) => res.status(404).render("pages/error", { title: "Page not found", message: "We couldn't find that page." }));
app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(error.status || 500).render("pages/error", {
    title: "Something went wrong",
    message: process.env.NODE_ENV === "production" ? "Please try again in a moment." : error.message,
  });
});

connectDatabase()
  .then(() => app.listen(port, () => console.log(`SCATCH is running at http://localhost:${port}`)))
  .catch((error) => {
    console.error("SCATCH could not start:", error.message);
    process.exitCode = 1;
  });

  //const PORT = 3001;

//app.listen(PORT , () => {
  // console.log(`Server running on http://localhost:${PORT}`);
//});