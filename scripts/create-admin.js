require("dotenv").config();

const mongoose = require("mongoose");
const connectDatabase = require("../config/database");
const User = require("../models/User");

async function createAdmin() {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!name || !email || !password || password.length < 12) {
    throw new Error("Set ADMIN_NAME, ADMIN_EMAIL, and an ADMIN_PASSWORD of at least 12 characters in .env.");
  }
  await connectDatabase();
  let user = await User.findOne({ email }).select("+password");
  if (!user) user = new User({ name, email, password, role: "admin" });
  else {
    user.name = name;
    user.password = password;
    user.role = "admin";
  }
  await user.save();
  console.log(`Admin account ready for ${email}.`);
  await mongoose.disconnect();
}

createAdmin().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});