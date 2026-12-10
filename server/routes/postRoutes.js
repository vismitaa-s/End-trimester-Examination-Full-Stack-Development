const express = require('express');
const {
  getPosts,
  getPostById,
  validatePostDraft,
  getSimilarPosts,
  createPost,
  updatePost,
  deletePost,
  votePost,
  getThreadOverview,
} = require('../controllers/postController');
const { getCommentsByPost, createComment } = require('../controllers/commentController');
const { protect, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createPostValidator,
  updatePostValidator,
  validateDraftValidator,
  voteValidator,
} = require('../validators/postValidator');
const { createCommentValidator } = require('../validators/commentValidator');

const router = express.Router();

router.get('/', optionalAuth, getPosts);
router.post('/validate', optionalAuth, validateDraftValidator, validate, validatePostDraft);
router.post('/', protect, createPostValidator, validate, createPost);

router.get('/:id/similar', getSimilarPosts);
router.get('/:id/overview', getThreadOverview);
router.get('/:id/comments', getCommentsByPost);
router.post('/:id/comments', protect, createCommentValidator, validate, createComment);
router.post('/:id/vote', protect, voteValidator, validate, votePost);

router.get('/:id', getPostById);
router.put('/:id', protect, updatePostValidator, validate, updatePost);
router.delete('/:id', protect, deletePost);

module.exports = router;
