/**
 * Custom operational error with an HTTP status code.
 */
class ApiError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

/**
 * 404 handler for unknown API routes.
 */
const notFound = (req, res, next) => {
  next(new ApiError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

/**
 * Central error-handling middleware returning { success: false, message }.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 404;
    message = 'Requested resource was not found';
  }

  // Mongoose duplicate unique key
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'field';
    message = `An account or item with that ${duplicateField} already exists`;
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join('. ');
  }

  // JWT verification errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired authentication token';
  }

  // Normalize status code to supported set when unexpected
  if (![400, 401, 403, 404, 409, 500].includes(statusCode)) {
    statusCode = statusCode >= 400 && statusCode < 500 ? 400 : 500;
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = { ApiError, notFound, errorHandler };
