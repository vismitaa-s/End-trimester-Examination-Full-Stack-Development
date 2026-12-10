const express = require('express');
const { createFeedback, getFeedback } = require('../controllers/feedbackController');
const validate = require('../middleware/validate');
const { createFeedbackValidator } = require('../validators/feedbackValidator');

const router = express.Router();

router.get('/', getFeedback);
router.post('/', createFeedbackValidator, validate, createFeedback);

module.exports = router;
