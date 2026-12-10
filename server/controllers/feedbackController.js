const Feedback = require('../models/Feedback');

/**
 * POST /api/feedback
 */
exports.createFeedback = async (req, res, next) => {
  try {
    const { name, email, category = 'general', message } = req.body;
    const feedback = await Feedback.create({ name, email, category, message });

    return res.status(201).json({
      success: true,
      message: 'Thank you for your feedback! It has been recorded.',
      data: feedback,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/feedback
 */
exports.getFeedback = async (req, res, next) => {
  try {
    const items = await Feedback.find().sort({ createdAt: -1 }).limit(12).lean();
    return res.status(200).json({
      success: true,
      message: 'Recent feedback fetched',
      data: items,
    });
  } catch (error) {
    return next(error);
  }
};
