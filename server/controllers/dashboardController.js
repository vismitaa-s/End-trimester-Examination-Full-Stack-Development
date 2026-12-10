const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');

/**
 * GET /api/dashboard/stats
 * Returns user post count, comment count, karma, 7-day activity, top communities, and most upvoted post.
 */
exports.getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [user, userPosts, userComments] = await Promise.all([
      User.findById(userId).select('username karma createdAt').lean(),
      Post.find({ author: userId })
        .populate('community', 'name')
        .sort({ createdAt: -1 })
        .lean(),
      Comment.find({ author: userId })
        .populate({
          path: 'post',
          select: 'community',
          populate: { path: 'community', select: 'name' },
        })
        .lean(),
    ]);

    const activePosts = userPosts.filter((p) => p.status === 'active');
    const mostUpvotedPost =
      [...activePosts].sort((a, b) => b.score - a.score)[0] || userPosts[0] || null;

    // Build last 7 days histogram
    const days = [];
    const dayMap = new Map();
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const isoKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const entry = { date: isoKey, label, posts: 0, comments: 0 };
      days.push(entry);
      dayMap.set(isoKey, entry);
    }

    for (const p of userPosts) {
      const key = new Date(p.createdAt).toISOString().slice(0, 10);
      if (dayMap.has(key)) dayMap.get(key).posts += 1;
    }

    for (const c of userComments) {
      const key = new Date(c.createdAt).toISOString().slice(0, 10);
      if (dayMap.has(key)) dayMap.get(key).comments += 1;
    }

    // Aggregate top communities by user's posts + comments
    const communityActivity = new Map();
    for (const p of userPosts) {
      const name = p.community?.name;
      if (!name) continue;
      if (!communityActivity.has(name)) {
        communityActivity.set(name, { name, posts: 0, comments: 0, total: 0 });
      }
      const row = communityActivity.get(name);
      row.posts += 1;
      row.total += 1;
    }

    for (const c of userComments) {
      const name = c.post?.community?.name;
      if (!name) continue;
      if (!communityActivity.has(name)) {
        communityActivity.set(name, { name, posts: 0, comments: 0, total: 0 });
      }
      const row = communityActivity.get(name);
      row.comments += 1;
      row.total += 1;
    }

    const topCommunities = Array.from(communityActivity.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    return res.status(200).json({
      success: true,
      message: 'Dashboard analytics fetched',
      data: {
        postCount: userPosts.length,
        commentCount: userComments.length,
        karma: user?.karma || 0,
        postsPerDay: days,
        topCommunities,
        mostUpvotedPost,
        myPosts: userPosts,
      },
    });
  } catch (error) {
    return next(error);
  }
};
