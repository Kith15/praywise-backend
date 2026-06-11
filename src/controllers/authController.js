const bcrypt = require("bcryptjs");
const { getDb } = require("../firebase/firestore");
const { generateToken } = require("../config/jwt");
const { sendSuccess, sendError } = require("../utils/response");

const SALT_ROUNDS = 12;
const USERS_COLLECTION = "users";

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
const register = async (req, res) => {
  try {
    const { fullname, email, password } = req.body;
    const db = getDb();

    // Check if email already exists
    const existingUserSnapshot = await db
      .collection(USERS_COLLECTION)
      .where("email", "==", email)
      .limit(1)
      .get();

    if (!existingUserSnapshot.empty) {
      return sendError(res, 409, "An account with this email already exists.");
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // Prepare user document
    const newUserRef = db.collection(USERS_COLLECTION).doc();
    const now = new Date().toISOString();

    const userDoc = {
      id: newUserRef.id,
      fullname: fullname.trim(),
      email,
      password: hashedPassword,
      createdAt: now,
      updatedAt: now,
    };

    // Save to Firestore
    await newUserRef.set(userDoc);

    // Generate JWT token
    const token = generateToken({ id: newUserRef.id, email });

    // Return response without password
    const { password: _pw, ...userWithoutPassword } = userDoc;

    return sendSuccess(res, 201, "Account created successfully.", {
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error("Register error:", error);
    return sendError(res, 500, "Failed to create account. Please try again.");
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and return token
 * @access  Public
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = getDb();

    // Find user by email
    const userSnapshot = await db
      .collection(USERS_COLLECTION)
      .where("email", "==", email)
      .limit(1)
      .get();

    if (userSnapshot.empty) {
      return sendError(res, 401, "Invalid email or password.");
    }

    const userDoc = userSnapshot.docs[0];
    const userData = userDoc.data();

    // Compare provided password with stored hash
    const isPasswordValid = await bcrypt.compare(password, userData.password);

    if (!isPasswordValid) {
      return sendError(res, 401, "Invalid email or password.");
    }

    // Generate JWT token
    const token = generateToken({ id: userDoc.id, email: userData.email });

    return sendSuccess(res, 200, "Login successful.", {
      token,
      user: {
        id: userDoc.id,
        fullname: userData.fullname,
        email: userData.email,
        createdAt: userData.createdAt,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return sendError(res, 500, "Login failed. Please try again.");
  }
};

/**
 * @route   GET /api/auth/profile
 * @desc    Get the authenticated user's profile
 * @access  Protected (JWT required)
 */
const getProfile = async (req, res) => {
  try {
    // req.user is attached by the protect middleware
    return sendSuccess(res, 200, "Profile retrieved successfully.", {
      user: req.user,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    return sendError(res, 500, "Failed to retrieve profile.");
  }
};

module.exports = { register, login, getProfile };
