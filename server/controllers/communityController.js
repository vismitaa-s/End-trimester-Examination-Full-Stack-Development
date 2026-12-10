const Community = require('../models/Community');
const Post = require('../models/Post');
const User = require('../models/User');
const { ApiError } = require('../middleware/errorHandler');

/**
 * GET /api/communities
 */
exports.getCommunities = async (req, res, next) => {
  try {
    const communities = await Community.find()
      .populate('creator', 'username')
      .sort({ name: 1 })
      .lean();

    const formatted = communities.map((c) => ({
      ...c,
      memberCount: c.members ? c.members.length : 0,
    }));

    return res.status(200).json({
      success: true,
      message: 'Communities fetched successfully',
      data: formatted,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/communities/:name
 */
exports.getCommunityByName = async (req, res, next) => {
  try {
    const community = await Community.findOne({ name: req.params.name.toLowerCase() })
      .populate('creator', 'username')
      .lean();

    if (!community) {
      return next(new ApiError(`Community r/${req.params.name} not found`, 404));
    }

    const postCount = await Post.countDocuments({ community: community._id, status: 'active' });

    return res.status(200).json({
      success: true,
      message: 'Community fetched successfully',
      data: {
        ...community,
        memberCount: community.members ? community.members.length : 0,
        postCount,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/communities
 */
exports.createCommunity = async (req, res, next) => {
  try {
    const { name, description, rules, settings } = req.body;
    const normalizedName = name.toLowerCase().trim();

    const existing = await Community.findOne({ name: normalizedName });
    if (existing) {
      return next(new ApiError(`Community r/${normalizedName} already exists`, 409));
    }

    const community = await Community.create({
      name: normalizedName,
      description,
      rules: rules || [],
      settings: {
        flairRequired: settings?.flairRequired ?? false,
        flairs: settings?.flairs || [],
        minTitleLength: settings?.minTitleLength ?? 5,
        bannedKeywords: settings?.bannedKeywords || [],
        allowLinks: settings?.allowLinks ?? true,
      },
      members: [req.user._id],
      creator: req.user._id,
    });

    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { joinedCommunities: community._id },
    });

    return res.status(201).json({
      success: true,
      message: `Community r/${community.name} created`,
      data: community,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/communities/:name
 */
exports.updateCommunity = async (req, res, next) => {
  try {
    const community = await Community.findOne({ name: req.params.name.toLowerCase() });
    if (!community) {
      return next(new ApiError(`Community r/${req.params.name} not found`, 404));
    }

    if (community.creator && community.creator.toString() !== req.user._id.toString()) {
      return next(new ApiError('Only the community creator can update this community', 403));
    }

    const { description, rules, settings } = req.body;
    if (description !== undefined) community.description = description;
    if (rules !== undefined) community.rules = rules;
    if (settings !== undefined) {
      community.settings = {
        ...community.settings.toObject(),
        ...settings,
      };
    }

    await community.save();

    return res.status(200).json({
      success: true,
      message: `Community r/${community.name} updated`,
      data: community,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/communities/:name
 */
exports.deleteCommunity = async (req, res, next) => {
  try {
    const community = await Community.findOne({ name: req.params.name.toLowerCase() });
    if (!community) {
      return next(new ApiError(`Community r/${req.params.name} not found`, 404));
    }

    if (community.creator && community.creator.toString() !== req.user._id.toString()) {
      return next(new ApiError('Only the community creator can delete this community', 403));
    }

    await User.updateMany(
      { joinedCommunities: community._id },
      { $pull: { joinedCommunities: community._id } }
    );
    await Post.deleteMany({ community: community._id });
    await community.deleteOne();

    return res.status(200).json({
      success: true,
      message: `Community r/${community.name} deleted`,
      data: { name: community.name },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/communities/:name/join
 */
exports.toggleJoinCommunity = async (req, res, next) => {
  try {
    const community = await Community.findOne({ name: req.params.name.toLowerCase() });
    if (!community) {
      return next(new ApiError(`Community r/${req.params.name} not found`, 404));
    }

    const userIdStr = req.user._id.toString();
    const isMember = community.members.some((m) => m.toString() === userIdStr);

    if (isMember) {
      community.members = community.members.filter((m) => m.toString() !== userIdStr);
      await User.findByIdAndUpdate(req.user._id, {
        $pull: { joinedCommunities: community._id },
      });
    } else {
      community.members.push(req.user._id);
      await User.findByIdAndUpdate(req.user._id, {
        $addToSet: { joinedCommunities: community._id },
      });
    }

    await community.save();

    return res.status(200).json({
      success: true,
      message: isMember ? `Left r/${community.name}` : `Joined r/${community.name}`,
      data: {
        joined: !isMember,
        memberCount: community.members.length,
        communityId: community._id,
        name: community.name,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/communities/:name/rules
 */
exports.getCommunityRules = async (req, res, next) => {
  try {
    const community = await Community.findOne({ name: req.params.name.toLowerCase() })
      .select('name description rules settings')
      .lean();

    if (!community) {
      return next(new ApiError(`Community r/${req.params.name} not found`, 404));
    }

    return res.status(200).json({
      success: true,
      message: 'Community rules fetched',
      data: community,
    });
  } catch (error) {
    return next(error);
  }
};
