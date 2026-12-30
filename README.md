# 🛍️ SCATCH – E-Commerce Website

A full-stack SCATCH storefront using Node.js, Express, EJS, MongoDB, Mongoose, Bootstrap 5, express-session, and bcrypt.

 Open http://localhost:3001

## Included

- MVC routes/controllers and EJS views styled with Bootstrap 5.
- bcrypt password hashing and MongoDB-persisted express sessions.
- MongoDB-backed users, catalog, categories, carts, wishlists, and orders.
- Server-validated checkout, stock checks, order records, and owner-only confirmation pages.
- `npm run seed` adds the sample catalog without overwriting existing products.
- For public deployment, use `HTTPS` and a strong session secret, restrict `MongoDB network access`, and add rate limiting.

## 🚀 Features

- 🔐 User Registration and Login
- 🚪 User Logout Functionality
- 🔒 Session-Based Authentication
- 🛒 Add Products to Cart
- ➕ Increase or Decrease Product Quantity
- 💰 Automatic Cart Total Calculation
- 🎨 Responsive and User-Friendly UI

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

## Run locally

Requires Node.js, npm, and a running MongoDB instance.

```powershell
npm install
Copy-Item .env.example .env
npm run seed
npm run create-admin
npm run dev
```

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

### 5\. Start the Server

``` bash
node server.js
```

### 6\. Open in Browser

``` text
http://localhost:3001
```

## 🎯 Project Objective

The main objective of SCATCH is to develop a functional e-commerce platform where users can browse products, manage shopping cart quantities and proceed to checkout.

## 👨‍💻 Developer

**Abhijeet Singh**

B.Tech – Computer Science 

GitHub: (<https://github.com/abhijeet92-bot>)
---

