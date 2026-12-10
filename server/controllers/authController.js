const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Community = require('../models/Community');
const Notification = require('../models/Notification');
const { ApiError } = require('../middleware/errorHandler');

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });

const sanitizeUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  karma: user.karma,
  joinedCommunities: user.joinedCommunities,
  createdAt: user.createdAt,
});

/**
 * POST /api/auth/register
 */
exports.register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const existing = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username }],
    });
    if (existing) {
      return next(new ApiError('Username or email is already registered', 409));
    }

    // Auto-join the first couple of communities if they exist
    const defaultCommunities = await Community.find().limit(2).select('_id');
    const joinedIds = defaultCommunities.map((c) => c._id);

    const user = await User.create({
      username,
      email,
      password,
      joinedCommunities: joinedIds,
    });

    if (joinedIds.length > 0) {
      await Community.updateMany(
        { _id: { $in: joinedIds } },
        { $addToSet: { members: user._id } }
      );
    }

    // Welcome notification
    await Notification.create({
      recipient: user._id,
      type: 'system',
      message: `Welcome to Threadly, ${user.username}! Explore communities or start your first thread.`,
      link: '/submit',
    });

    const token = signToken(user._id);
    const populatedUser = await User.findById(user._id)
      .select('-password')
      .populate('joinedCommunities', 'name description');

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        token,
        user: sanitizeUser(populatedUser),
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/login
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password')
      .populate('joinedCommunities', 'name description');

    if (!user || !(await user.matchPassword(password))) {
      return next(new ApiError('Invalid email or password', 401));
    }

    const token = signToken(user._id);
    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/auth/me
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('joinedCommunities', 'name description');

    return res.status(200).json({
      success: true,
      message: 'Current user profile fetched',
      data: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};
