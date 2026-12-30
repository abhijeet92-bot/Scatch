require("dotenv").config();

const mongoose = require("mongoose");
const connectDatabase = require("../config/database");
const Product = require("../models/Product");

const products = [
  { name: "Everyday Canvas Tote", slug: "everyday-canvas-tote", description: "A sturdy carryall for your everyday rounds.", category: "Accessories", price: 28, stock: 35, image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85" },
  { name: "Studio Heavyweight Hoodie", slug: "studio-heavyweight-hoodie", description: "A relaxed, heavyweight layer made for slow mornings and long days.", category: "Clothing", price: 84, stock: 20, image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85" },
  { name: "Daily Runner Sneaker", slug: "daily-runner-sneaker", description: "An easy everyday sneaker with a little extra color.", category: "Footwear", price: 112, stock: 16, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85" },
  { name: "Field Notes 6-Panel Cap", slug: "field-notes-6-panel-cap", description: "A classic six-panel cap for the days outside.", category: "Accessories", price: 36, stock: 28, image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=85" },
];

async function seed() {
  await connectDatabase();
  for (const product of products) {
    await Product.updateOne({ slug: product.slug }, { $setOnInsert: product }, { upsert: true });
  }
  console.log(`Seeded ${products.length} SCATCH products; existing products were left unchanged.`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exitCode = 1;
});