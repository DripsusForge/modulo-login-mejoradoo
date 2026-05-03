const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { verifyToken } = require("../middleware/authMiddleware");

// Rutas públicas
router.post("/register", authController.register);
router.post("/login", authController.login);
router.get("/verify", authController.verifyEmail);
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password", authController.resetPassword);

// Rutas protegidas (requieren token)
router.post("/logout", verifyToken, authController.logout);
router.get("/perfil", verifyToken, authController.getProfile);
router.put("/perfil", verifyToken, authController.updateProfile);

module.exports = router;