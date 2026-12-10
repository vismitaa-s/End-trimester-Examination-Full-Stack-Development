const Post = require('../models/Post');
const Community = require('../models/Community');
const User = require('../models/User');

/**
 * GET /api/search?q=&type=posts|communities|users
 */
exports.searchAll = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const type = req.query.type || 'all';

    if (!q) {
      return res.status(200).json({
        success: true,
        message: 'Provide a search query',
        data: { posts: [], communities: [], users: [] },
      });
    }

    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const results = { posts: [], communities: [], users: [] };

    if (type === 'all' || type === 'posts') {
      // Try MongoDB text index first, supplement with regex for partial prefix matches in dropdown
      const textMatches = await Post.find(
        { status: 'active', $text: { $search: q } },
        { scoreMeta: { $meta: 'textScore' } }
      )
        .populate('author', 'username')
        .populate('community', 'name')
        .sort({ scoreMeta: { $meta: 'textScore' } })
        .limit(15)
        .lean();

      if (textMatches.length > 0) {
        results.posts = textMatches;
      } else {
        results.posts = await Post.find({
          status: 'active',
          $or: [{ title: regex }, { body: regex }],
        })
          .populate('author', 'username')
          .populate('community', 'name')
          .sort({ score: -1, createdAt: -1 })
          .limit(15)
          .lean();
      }
    }

    if (type === 'all' || type === 'communities') {
      const communities = await Community.find({
        $or: [{ name: regex }, { description: regex }],
      })
        .limit(12)
        .lean();
      results.communities = communities.map((c) => ({
        ...c,
        memberCount: c.members ? c.members.length : 0,
      }));
    }

    if (type === 'all' || type === 'users') {
      results.users = await User.find({ username: regex })
        .select('username karma joinedCommunities createdAt')
        .limit(12)
        .lean();
    }

    return res.status(200).json({
      success: true,
      message: 'Search completed',
      data: results,
    });
  } catch (error) {
    return next(error);
  }
};
