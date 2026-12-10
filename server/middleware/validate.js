const { validationResult } = require('express-validator');

/**
 * Collect express-validator errors and respond with 400 and structured field errors.
 */
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path || err.param || 'general',
    message: err.msg,
  }));

  return res.status(400).json({
    success: false,
    message: errors[0]?.message || 'Validation failed',
    errors,
  });
};

module.exports = validate;
