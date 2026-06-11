const express = require("express");
const router = express.Router();

const { register, login, getProfile } = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const { validateRegister, validateLogin } = require("../middleware/validate");

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post("/register", validateRegister, register);

/**
 * @route   POST /api/auth/login
 * @desc    Login with email and password
 * @access  Public
 */
router.post("/login", validateLogin, login);

/**
 * @route   GET /api/auth/profile
 * @desc    Get authenticated user's profile
 * @access  Protected
 */
router.get("/profile", protect, getProfile);

module.exports = router;
