const { body } = require('express-validator');

const createCommunityValidator = [
  body('name')
    .trim()
    .toLowerCase()
    .notEmpty()
    .withMessage('Community name is required')
    .matches(/^[a-z0-9_]{3,24}$/)
    .withMessage('Name must be 3-24 lowercase letters, numbers, or underscores'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters'),
  body('rules').optional().isArray().withMessage('Rules must be an array'),
  body('settings').optional().isObject().withMessage('Settings must be an object'),
];

const updateCommunityValidator = [
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters'),
  body('rules').optional().isArray().withMessage('Rules must be an array'),
  body('settings').optional().isObject().withMessage('Settings must be an object'),
];

module.exports = { createCommunityValidator, updateCommunityValidator };
