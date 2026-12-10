const mongoose = require('mongoose');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Community = require('../models/Community');
const User = require('../models/User');
const { ApiError } = require('../middleware/errorHandler');
const { validateDraftAgainstCommunity } = require('../utils/ruleEngine');
const { applyVote } = require('../utils/voteHelper');

/**
 * Resolve a community parameter by ObjectId or lowercase name.
 */
async function resolveCommunity(communityParam) {
  if (!communityParam) return null;
  if (mongoose.Types.ObjectId.isValid(communityParam)) {
    const byId = await Community.findById(communityParam);
    if (byId) return byId;
  }
  return Community.findOne({ name: communityParam.toLowerCase().trim() });
}

/**
 * Compute Reddit-style hot score adjusting score by age in hours.
 */
function computeHotScore(post) {
  const ageHours = Math.max(0, (Date.now() - new Date(post.createdAt).getTime()) / 36e5);
  return (post.score + 1) / Math.pow(ageHours + 2, 1.5);
}

/**
 * GET /api/posts?search=&community=&flair=&sort=hot|new|top&time=day|week|all&page=&limit=
 */
exports.getPosts = async (req, res, next) => {
  try {
    const {
      search = '',
      community = '',
      flair = '',
      sort = 'hot',
      time = 'all',
      author = '',
      includeRemoved = 'false',
      page = 1,
      limit = 10,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

    const query = {};

    // Only allow viewing removed posts when filtering by own author in dashboard
    if (includeRemoved === 'true' && req.user && author === 'me') {
      query.author = req.user._id;
    } else {
      query.status = 'active';
      if (author === 'me' && req.user) {
        query.author = req.user._id;
      } else if (author && mongoose.Types.ObjectId.isValid(author)) {
        query.author = author;
      }
    }

    if (community && community !== 'all') {
      const commDoc = await resolveCommunity(community);
      if (!commDoc) {
        return res.status(200).json({
          success: true,
          message: 'Posts fetched successfully',
          data: { posts: [], total: 0, page: pageNum, pages: 1 },
        });
      }
      query.community = commDoc._id;
    }

    if (flair) {
      query.flair = flair;
    }

    if (search.trim()) {
      query.$text = { $search: search.trim() };
    }

    // Time window applies especially to 'top' (or whenever requested)
    if (sort === 'top' && time !== 'all') {
      const now = Date.now();
      const ms = time === 'day' ? 24 * 3600 * 1000 : time === 'week' ? 7 * 24 * 3600 * 1000 : 0;
      if (ms > 0) {
        query.createdAt = { $gte: new Date(now - ms) };
      }
    }

    let posts = [];
    let total = 0;

    if (sort === 'hot') {
      // Fetch matching posts, sort by hot score (pinned first within community view), then paginate
      const allMatching = await Post.find(query)
        .populate('author', 'username karma')
        .populate('community', 'name description settings')
        .lean();

      allMatching.sort((a, b) => {
        if (community && community !== 'all' && a.isPinned !== b.isPinned) {
          return a.isPinned ? -1 : 1;
        }
        return computeHotScore(b) - computeHotScore(a);
      });

      total = allMatching.length;
      const start = (pageNum - 1) * limitNum;
      posts = allMatching.slice(start, start + limitNum);
    } else {
      const sortOption =
        sort === 'top'
          ? { score: -1, createdAt: -1 }
          : { createdAt: -1 };

      total = await Post.countDocuments(query);
      posts = await Post.find(query)
        .populate('author', 'username karma')
        .populate('community', 'name description settings')
        .sort(sortOption)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean();
    }

    return res.status(200).json({
      success: true,
      message: 'Posts fetched successfully',
      data: {
        posts,
        total,
        page: pageNum,
        pages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/posts/:id
 */
exports.getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username karma createdAt')
      .populate('community', 'name description rules settings members');

    if (!post) {
      return next(new ApiError('Post not found', 404));
    }

    return res.status(200).json({
      success: true,
      message: 'Post fetched successfully',
      data: post,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/posts/validate
 */
exports.validatePostDraft = async (req, res, next) => {
  try {
    const { community: communityParam, ...draft } = req.body;
    const community = await resolveCommunity(communityParam);

    if (!community) {
      return res.status(200).json({
        success: true,
        message: 'Select a community to check rules',
        data: { errors: [], warnings: [] },
      });
    }

    const result = validateDraftAgainstCommunity(draft, community, { isSubmit: false });

    return res.status(200).json({
      success: true,
      message: 'Draft validated against community rules',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/posts/:id/similar?title=&community=
 */
exports.getSimilarPosts = async (req, res, next) => {
  try {
    const { title = '', community = '' } = req.query;
    const rawKeywords = title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'how', 'what', 'why'].includes(w));

    if (rawKeywords.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No similar posts found',
        data: [],
      });
    }

    const query = { status: 'active' };
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
      query._id = { $ne: req.params.id };
    }

    if (community) {
      const commDoc = await resolveCommunity(community);
      if (commDoc) {
        query.community = commDoc._id;
      }
    }

    const regex = new RegExp(rawKeywords.slice(0, 6).join('|'), 'i');
    query.title = regex;

    const candidates = await Post.find(query)
      .populate('community', 'name')
      .populate('author', 'username')
      .sort({ score: -1, createdAt: -1 })
      .limit(10)
      .lean();

    // Rank by number of overlapping keywords
    const scored = candidates
      .map((post) => {
        const lowerTitle = post.title.toLowerCase();
        const matches = rawKeywords.filter((kw) => lowerTitle.includes(kw)).length;
        return { ...post, matchCount: matches };
      })
      .filter((p) => p.matchCount >= 1)
      .sort((a, b) => b.matchCount - a.matchCount)
      .slice(0, 4);

    return res.status(200).json({
      success: true,
      message: 'Similar posts checked',
      data: scored,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/posts
 */
exports.createPost = async (req, res, next) => {
  try {
    const { title, body = '', type = 'text', url = '', flair = '', community: communityParam } = req.body;
    const community = await resolveCommunity(communityParam);

    if (!community) {
      return next(new ApiError('Selected community does not exist', 404));
    }

    const { errors } = validateDraftAgainstCommunity(
      { title, body, type, url, flair },
      community,
      { isSubmit: true }
    );

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0].message,
        errors,
      });
    }

    const post = await Post.create({
      title: title.trim(),
      body: body.trim(),
      type,
      url: url.trim(),
      flair: flair.trim(),
      author: req.user._id,
      community: community._id,
      upvotes: [req.user._id],
      score: 1,
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { karma: 1 } });

    const populated = await Post.findById(post._id)
      .populate('author', 'username karma')
      .populate('community', 'name description');

    return res.status(201).json({
      success: true,
      message: 'Post published successfully',
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/posts/:id
 */
exports.updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return next(new ApiError('Post not found', 404));
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return next(new ApiError('Only the post author can edit this post', 403));
    }

    const { title, body, url, flair, status } = req.body;
    if (title !== undefined) post.title = title.trim();
    if (body !== undefined) post.body = body.trim();
    if (url !== undefined) post.url = url.trim();
    if (flair !== undefined) post.flair = flair.trim();
    if (status !== undefined) post.status = status;

    await post.save();

    const populated = await Post.findById(post._id)
      .populate('author', 'username karma')
      .populate('community', 'name description');

    return res.status(200).json({
      success: true,
      message: 'Post updated successfully',
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/posts/:id
 */
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return next(new ApiError('Post not found', 404));
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return next(new ApiError('Only the post author can delete this post', 403));
    }

    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Post deleted successfully',
      data: { _id: post._id },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/posts/:id/vote
 */
exports.votePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return next(new ApiError('Post not found', 404));
    }

    const value = Number(req.body.value);
    const { nextVote, karmaDelta } = applyVote(post, req.user._id, value);
    await post.save();

    if (karmaDelta !== 0) {
      await User.findByIdAndUpdate(post.author, { $inc: { karma: karmaDelta } });
    }

    return res.status(200).json({
      success: true,
      message: 'Vote recorded',
      data: {
        _id: post._id,
        score: post.score,
        upvotes: post.upvotes,
        downvotes: post.downvotes,
        userVote: nextVote,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/posts/:id/overview
 * Builds the Thread Overview Panel data purely from MongoDB comments (no external AI).
 */
exports.getThreadOverview = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username').lean();
    if (!post) {
      return next(new ApiError('Post not found', 404));
    }

    const comments = await Comment.find({ post: post._id })
      .populate('author', 'username')
      .sort({ createdAt: 1 })
      .lean();

    const total = comments.length;
    const opId = post.author?._id?.toString();
    const opReplies = comments.filter((c) => c.author?._id?.toString() === opId).length;
    const participantIds = new Set(comments.map((c) => c.author?._id?.toString()).filter(Boolean));
    if (opId) participantIds.add(opId);

    // Build parent -> children map to measure total descendant branch sizes
    const childrenByParent = new Map();
    for (const c of comments) {
      const key = c.parentComment ? c.parentComment.toString() : 'root';
      if (!childrenByParent.has(key)) childrenByParent.set(key, []);
      childrenByParent.get(key).push(c);
    }

    const countDescendants = (commentId) => {
      const children = childrenByParent.get(commentId.toString()) || [];
      let count = children.length;
      for (const child of children) {
        count += countDescendants(child._id);
      }
      return count;
    };

    const topLevelComments = childrenByParent.get('root') || [];
    const branches = topLevelComments
      .map((rootComment) => {
        const replyCount = countDescendants(rootComment._id);
        const cleanBody = rootComment.body.replace(/\s+/g, ' ').trim();
        const preview = cleanBody.length > 90 ? `${cleanBody.slice(0, 87)}...` : cleanBody;
        return {
          commentId: rootComment._id,
          author: rootComment.author?.username || 'member',
          score: rootComment.score,
          preview,
          replyCount,
        };
      })
      .sort((a, b) => b.replyCount - a.replyCount || b.score - a.score)
      .slice(0, 5);

    // Top 3 comments by score for deterministic summary
    const topThree = [...comments].sort((a, b) => b.score - a.score).slice(0, 3);

    let summary = 'No replies yet — start the conversation by sharing the first thoughtful response.';
    if (total > 0) {
      const highlights = topThree.map((c) => {
        const snippet = c.body.replace(/\s+/g, ' ').trim();
        const short = snippet.length > 85 ? `${snippet.slice(0, 82)}...` : snippet;
        return `u/${c.author?.username || 'member'} (+${c.score}): "${short}"`;
      });

      const opNote =
        opReplies > 0
          ? `The original poster (u/${post.author?.username}) has chimed in ${opReplies} ${opReplies === 1 ? 'time' : 'times'}.`
          : 'The original poster has not replied in the comments yet.';

      summary = `${total} ${total === 1 ? 'comment' : 'comments'} across ${participantIds.size} ${participantIds.size === 1 ? 'participant' : 'participants'}. ${opNote} Top viewpoints: ${highlights.join(' | ')}`;
    }

    return res.status(200).json({
      success: true,
      message: 'Thread overview generated',
      data: {
        summary,
        stats: {
          total,
          opReplies,
          participants: participantIds.size,
        },
        branches,
      },
    });
  } catch (error) {
    return next(error);
  }
};
