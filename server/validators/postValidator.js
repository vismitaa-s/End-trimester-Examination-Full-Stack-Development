const { body } = require('express-validator');

const createPostValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 300 })
    .withMessage('Title must be between 3 and 300 characters'),
  body('community').trim().notEmpty().withMessage('Community is required'),
  body('type')
    .optional()
    .isIn(['text', 'link', 'image'])
    .withMessage('Post type must be text, link, or image'),
  body('url')
    .optional({ checkFalsy: true })
    .isURL({ require_protocol: true })
    .withMessage('URL must be a valid web address including http:// or https://'),
  body('body').optional().isString().withMessage('Body must be text'),
  body('flair').optional().isString().trim(),
];

const updatePostValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 300 })
    .withMessage('Title must be between 3 and 300 characters'),
  body('body').optional().isString().withMessage('Body must be text'),
  body('url')
    .optional({ checkFalsy: true })
    .isURL({ require_protocol: true })
    .withMessage('URL must be a valid web address including http:// or https://'),
  body('flair').optional().isString().trim(),
  body('status')
    .optional()
    .isIn(['active', 'removed'])
    .withMessage('Status must be active or removed'),
];

const validateDraftValidator = [
  body('community').optional().isString().trim(),
  body('title').optional().isString(),
  body('body').optional().isString(),
  body('type').optional().isIn(['text', 'link', 'image']),
  body('url').optional().isString(),
  body('flair').optional().isString(),
];

const voteValidator = [
  body('value')
    .isInt({ min: -1, max: 1 })
    .withMessage('Vote value must be 1, -1, or 0'),
];

module.exports = {
  createPostValidator,
  updatePostValidator,
  validateDraftValidator,
  voteValidator,
};
