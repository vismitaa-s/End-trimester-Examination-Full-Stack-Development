const express = require('express');
const {
  updateComment,
  deleteComment,
  voteComment,
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { updateCommentValidator } = require('../validators/commentValidator');
const { voteValidator } = require('../validators/postValidator');

const router = express.Router();

router.put('/:id', protect, updateCommentValidator, validate, updateComment);
router.delete('/:id', protect, deleteComment);
router.post('/:id/vote', protect, voteValidator, validate, voteComment);

module.exports = router;
