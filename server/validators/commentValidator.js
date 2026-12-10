const { body } = require('express-validator');

const createCommentValidator = [
  body('body')
    .trim()
    .notEmpty()
    .withMessage('Comment cannot be empty')
    .isLength({ min: 1, max: 5000 })
    .withMessage('Comment cannot exceed 5000 characters'),
  body('parentComment')
    .optional({ nullable: true })
    .isMongoId()
    .withMessage('Invalid parent comment identifier'),
];

const updateCommentValidator = [
  body('body')
    .trim()
    .notEmpty()
    .withMessage('Comment cannot be empty')
    .isLength({ min: 1, max: 5000 })
    .withMessage('Comment cannot exceed 5000 characters'),
];

module.exports = { createCommentValidator, updateCommentValidator };
