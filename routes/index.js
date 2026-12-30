const express = require("express");
const authController = require("../controllers/authController");
const adminController = require("../controllers/adminController");
const cartController = require("../controllers/cartController");
const orderController = require("../controllers/orderController");
const shopController = require("../controllers/shopController");
const { requireAdmin, requireAuth } = require("../middleware/security");

const router = express.Router();

router.get("/", requireAuth, shopController.index);
router.get("/shop", requireAuth, shopController.index);
router.get("/search", shopController.searchPage);
router.get("/search/results", shopController.searchResults);
router.get("/products/:slug", requireAuth, shopController.productDetails);
router.get("/login", authController.showLogin);
router.post("/login", authController.login);
router.get("/signup", authController.showSignup);
router.post("/signup", authController.signup);
router.post("/logout", authController.logout);

router.get("/cart", requireAuth, cartController.show);
router.post("/cart/add/:productId", cartController.add);
router.post("/cart/update/:productId", cartController.update);
router.post("/cart/remove/:productId", cartController.remove);
router.get("/wishlist", requireAuth, cartController.showWishlist);
router.post("/wishlist/toggle/:productId", requireAuth, cartController.toggleWishlist);

router.get("/checkout", requireAuth, orderController.showCheckout);
router.post("/checkout", requireAuth, orderController.placeOrder);
router.get("/orders/:orderId/confirmation", requireAuth, orderController.confirmation);
router.get("/orders", requireAuth, orderController.history);
router.get("/profile", requireAuth, authController.showProfile);

router.get("/admin", requireAdmin, adminController.dashboard);
router.post("/admin/products", requireAdmin, adminController.createProduct);
router.post("/admin/orders/:orderId/status", requireAdmin, adminController.updateOrderStatus);


module.exports = router;