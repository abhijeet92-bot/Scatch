# SCATCH

A full-stack SCATCH storefront using Node.js, Express, EJS, MongoDB, Mongoose, Bootstrap 5, express-session, and bcrypt.

## Run locally

Requires Node.js 18+, npm, and a running MongoDB instance.

```powershell
npm install
Copy-Item .env.example .env
npm run seed
npm run create-admin
npm run dev
```

Set a unique `SESSION_SECRET`, `MONGODB_URI`, and admin credentials in `.env` before running the commands. Open http://localhost:3001. Stop the server with Ctrl+C.

## Included

- MVC routes/controllers and EJS views styled with Bootstrap 5.
- bcrypt password hashing and MongoDB-persisted express sessions.
- MongoDB-backed users, catalog, categories, carts, wishlists, and orders.
- Guest cart persistence in the MongoDB session, merged into the account after login.
- Server-validated checkout, stock checks, order records, and owner-only confirmation pages.
- Role-gated admin dashboard for products and order status management.
- `npm run seed` adds the sample catalog without overwriting existing products.
- `npm run create-admin` creates or updates the admin from environment credentials; public signup cannot create admins.

Payment choices are cash on delivery and UPI at delivery; no payment processor is connected. For public deployment, use HTTPS and a strong session secret, restrict MongoDB network access, and add rate limiting and operational monitoring.


# 🛍️ SCATCH – E-Commerce Website

SCATCH is a modern e-commerce web application designed for online shopping. It allows users to explore different types of bags, manage their shopping cart, and complete the checkout process through a simple and user-friendly interface.

## 🚀 Features

- 🔐 User Registration and Login
- 🚪 User Logout Functionality
- 🛒 Add Products to Cart
- ➕ Increase or Decrease Product Quantity
- 💰 Automatic Cart Total Calculation
- 🛍️ Browse Different Types of Bags
- 📦 Checkout Page
- 🎨 Responsive and User-Friendly UI
- 🔒 Session-Based Authentication

## 🛠️ Technologies Used

**Frontend:**

- HTML5
- CSS3
- JavaScript
- Bootstrap(FRAMEWORK)
- EJS

**Backend:**

- Node.js
- Express.js
- JavaScript

**Database:**

- MongoDB
- Mongoose(ODM)

## 📂 Project Structure

``` text
SCATCH/
│
├── public/
│   ├── images/
│   ├── stylesheets/
│   └── javascripts/
│
├── views/
│   ├── index.ejs
│   ├── login.ejs
│   ├── shop.ejs
│   ├── cart.ejs
│   └── checkout.ejs
│
├── models/
├── routes/
├── config/
│
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

*Note: Folder structure may vary depending on your implementation.*

## ⚙️ Installation and Setup

### 1\. Clone the Repository

``` bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2\. Navigate to Project Folder

``` bash
cd SCATCH
```

### 3\. Install Dependencies

``` bash
npm install
```

### 4\. Configure Environment Variables

Create a `.env` file in the root directory and configure your database connection and other required environment variables.

``` env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
```

### 5\. Start the Server

``` bash
node server.js
```

### 6\. Open in Browser

``` text
http://localhost:3001
```

## 🎯 Project Objective

The main objective of SCATCH is to develop a functional e-commerce platform where users can browse products, manage shopping cart quantities, view updated prices, and proceed to checkout.

## 👨‍💻 Developer

**Abhijeet Singh**

B.Tech – Computer Science \& Engineering


GitHub: [abhijeet92-bot](<https://github.com/abhijeet92-bot>)

---

