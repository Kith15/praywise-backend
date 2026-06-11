const { verifyToken } = require("../config/jwt");
const { getDb } = require("../firebase/firestore");
const { sendError } = require("../utils/response");

/**
 * Middleware to protect routes with JWT authentication.
 * Attaches the authenticated user document to req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError(res, 401, "Access denied. No token provided.");
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return sendError(res, 401, "Access denied. Token is missing.");
    }

    // Verify and decode token
    const decoded = verifyToken(token);

    // Fetch user from Firestore to ensure they still exist
    const db = getDb();
    const userDoc = await db.collection("users").doc(decoded.id).get();

    if (!userDoc.exists) {
      return sendError(res, 401, "User associated with this token no longer exists.");
    }

    const userData = userDoc.data();

    // Attach user to request (exclude sensitive fields)
    req.user = {
      id: userDoc.id,
      fullname: userData.fullname,
      email: userData.email,
      createdAt: userData.createdAt,
    };

    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return sendError(res, 401, "Invalid token.");
    }
    if (error.name === "TokenExpiredError") {
      return sendError(res, 401, "Token has expired. Please login again.");
    }
    console.error("Auth middleware error:", error);
    return sendError(res, 500, "Authentication error.");
  }
};

module.exports = { protect };
