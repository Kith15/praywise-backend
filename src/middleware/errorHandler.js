const { sendError } = require("../utils/response");

/**
 * Global 404 handler for undefined routes.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Global error handler middleware.
 * Must be registered last in the Express app.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === "production" && statusCode === 500
      ? "Internal Server Error"
      : err.message || "Something went wrong";

  if (statusCode === 500) {
    console.error("Unhandled Error:", err);
  }

  return sendError(res, statusCode, message);
};

module.exports = { notFound, errorHandler };
