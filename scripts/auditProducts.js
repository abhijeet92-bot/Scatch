require("dotenv").config();

const mongoose = require("mongoose");
const connectDatabase = require("../config/database");
const Product = require("../models/Product");

async function auditProducts() {
  await connectDatabase();
  const [total, categories, duplicateNames, duplicateSlugs, repeatedImages] = await Promise.all([
    Product.countDocuments(),
    Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Product.aggregate([{ $group: { _id: "$name", count: { $sum: 1 } } }, { $match: { count: { $gt: 1 } } }]),
    Product.aggregate([{ $group: { _id: "$slug", count: { $sum: 1 } } }, { $match: { count: { $gt: 1 } } }]),
    Product.aggregate([
      { $match: { image: { $type: "string", $ne: "" } } },
      { $group: { _id: "$image", count: { $sum: 1 }, names: { $push: "$name" } } },
      { $match: { count: { $gt: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
    ]),
  ]);

  console.log(JSON.stringify({ total, categories, duplicateNames, duplicateSlugs, repeatedImages }, null, 2));
  await mongoose.disconnect();
}

auditProducts().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
