require("dotenv").config();

const mongoose = require("mongoose");
const connectDatabase = require("../config/database");
const Product = require("../models/Product");

const catalog = [
  ["Accessories", "Canvas Tote", "Weekender Pouch", "Leather Card Holder", "Field Notes Cap", "Everyday Belt", "Travel Organizer", "Studio Sunglasses", "Soft Beanie", "Canvas Crossbody", "Minimal Wallet", "Desk Pouch", "Transit Key Fob", "Woven Strap", "City Scarf", "Compact Coin Purse", "Linen Cap"],
  ["Clothing", "Heavyweight Hoodie", "Essential Tee", "Relaxed Sweatshirt", "Canvas Overshirt", "Daily Chino", "Cotton Crewneck", "Field Jacket", "Soft Lounge Shirt", "Classic Denim Jacket", "Weekend Polo", "Track Jacket", "Boxy Linen Shirt", "Ribbed Henley", "Cotton Cardigan", "Utility Vest", "Straight Leg Jeans"],
  ["Footwear", "Daily Runner", "Court Sneaker", "Canvas High Top", "Trail Runner", "Leather Low Sneaker", "Retro Track Shoe", "Minimal Slip-On", "Everyday Skate Shoe", "Suede Trainer", "Cloud Walk Sneaker", "Field Boot", "Classic Sandal", "Lightweight Running Shoe", "Street High Top", "Commuter Sneaker", "Canvas Deck Shoe"],
  ["Bags", "Day Backpack", "Urban Daypack", "Rolltop Rucksack", "Commuter Backpack", "Mini Sling Bag", "Canvas Messenger", "Travel Duffel", "Studio Backpack", "Laptop Backpack", "Weekend Carryall", "Utility Crossbody", "Trail Pack", "Lightweight Backpack", "Modern Tote", "Gym Duffel", "Compact Pack"],
  ["Watches", "Studio Watch", "Minimal Steel Watch", "Canvas Strap Watch", "Field Watch", "Classic Leather Watch", "Modern Chronograph", "Everyday Watch", "Round Dial Watch", "Retro Digital Watch", "Midnight Watch", "Silver Minimal Watch", "Olive Field Watch", "Navy Strap Watch", "Black Quartz Watch", "Automatic Watch", "Slim Solar Watch"],
];

const categoryImages = {
  Accessories: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85",
  Clothing: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85",
  Footwear: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
  Bags: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85",
  Watches: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85",
};

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const products = catalog.flatMap((group, categoryIndex) => {
  const [category, ...items] = group;
  return items.map((item, itemIndex) => {
    const name = `SCATCH ${item}`;
    const number = categoryIndex * items.length + itemIndex;
    return {
      name,
      slug: `${slugify(name)}-${categoryIndex + 1}-${itemIndex + 1}`,
      description: `The SCATCH ${item.toLowerCase()} combines considered materials, everyday comfort and a clean finish for daily use.`,
      category,
      price: Number((24 + ((number * 11) % 156) + (itemIndex % 3) * 0.5).toFixed(2)),
      image: categoryImages[category],
      stock: 8 + ((number * 7) % 43),
      active: true,
    };
  });
});

async function seedProducts() {
  await connectDatabase();
  let inserted = 0;
  let existing = 0;

  for (const product of products) {
    const result = await Product.updateOne(
      { $or: [{ slug: product.slug }, { name: product.name }] },
      { $setOnInsert: product },
      { upsert: true },
    );
    if (result.upsertedCount === 1) inserted += 1;
    else existing += 1;
  }

  console.log(`SCATCH product seed complete: ${inserted} added, ${existing} already present, ${products.length} catalog entries checked.`);
  await mongoose.disconnect();
}

seedProducts().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
