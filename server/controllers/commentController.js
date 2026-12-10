const Comment = require('../models/Comment');
const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { ApiError } = require('../middleware/errorHandler');
const { applyVote } = require('../utils/voteHelper');

/**
 * GET /api/posts/:id/comments?filter=all|op|pinned|top
 */
exports.getCommentsByPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('community', 'name').lean();
    if (!post) {
      return next(new ApiError('Post not found', 404));
    }

    const { filter = 'all' } = req.query;
    let comments = await Comment.find({ post: post._id })
      .populate('author', 'username karma')
      .sort(filter === 'top' ? { score: -1, createdAt: 1 } : { isPinned: -1, score: -1, createdAt: 1 })
      .lean();

    if (filter === 'op') {
      const opId = post.author.toString();
      comments = comments.filter((c) => c.author?._id?.toString() === opId);
    } else if (filter === 'pinned') {
      comments = comments.filter((c) => c.isPinned);
    }

    return res.status(200).json({
      success: true,
      message: 'Comments fetched successfully',
      data: comments,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/posts/:id/comments
 */
exports.createComment = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('community', 'name');
    if (!post) {
      return next(new ApiError('Post not found', 404));
    }

    const { body, parentComment = null } = req.body;
    let parentDoc = null;

    if (parentComment) {
      parentDoc = await Comment.findById(parentComment);
      if (!parentDoc || parentDoc.post.toString() !== post._id.toString()) {
        return next(new ApiError('Parent comment not found on this post', 404));
      }
    }

    const comment = await Comment.create({
      body: body.trim(),
      author: req.user._id,
      post: post._id,
      parentComment: parentDoc ? parentDoc._id : null,
      upvotes: [req.user._id],
      score: 1,
    });

    post.commentCount += 1;
    await post.save();
    await User.findByIdAndUpdate(req.user._id, { $inc: { karma: 1 } });

    const threadLink = `/r/${post.community?.name || 'general'}/comments/${post._id}`;

    // Notify parent comment author or post author
    if (parentDoc && parentDoc.author.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: parentDoc.author,
        type: 'reply',
        message: `u/${req.user.username} replied to your comment on "${post.title}"`,
        link: threadLink,
      });
    } else if (!parentDoc && post.author.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: post.author,
        type: 'reply',
        message: `u/${req.user.username} commented on your post "${post.title}"`,
        link: threadLink,
      });
    }

    const populated = await Comment.findById(comment._id).populate('author', 'username karma');

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/comments/:id
 */
exports.updateComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return next(new ApiError('Comment not found', 404));
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return next(new ApiError('Only the comment author can edit this comment', 403));
    }

    comment.body = req.body.body.trim();
    await comment.save();

    const populated = await Comment.findById(comment._id).populate('author', 'username karma');

    return res.status(200).json({
      success: true,
      message: 'Comment updated successfully',
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/comments/:id
 */
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return next(new ApiError('Comment not found', 404));
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return next(new ApiError('Only the comment author can delete this comment', 403));
    }

    // Collect this comment and all nested descendants so commentCount stays accurate
    const allPostComments = await Comment.find({ post: comment.post }).select('_id parentComment').lean();
    const toDelete = new Set([comment._id.toString()]);
    let added = true;
    while (added) {
      added = false;
      for (const item of allPostComments) {
        if (item.parentComment && toDelete.has(item.parentComment.toString()) && !toDelete.has(item._id.toString())) {
          toDelete.add(item._id.toString());
          added = true;
        }
      }
    }

    const deletedIds = Array.from(toDelete);
    await Comment.deleteMany({ _id: { $in: deletedIds } });

    const remainingCount = await Comment.countDocuments({ post: comment.post });
    await Post.findByIdAndUpdate(comment.post, { commentCount: remainingCount });

    return res.status(200).json({
      success: true,
      message: 'Comment deleted successfully',
      data: { deletedIds, commentCount: remainingCount },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/comments/:id/vote
 */
exports.voteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return next(new ApiError('Comment not found', 404));
    }

    const value = Number(req.body.value);
    const { nextVote, karmaDelta } = applyVote(comment, req.user._id, value);
    await comment.save();

    if (karmaDelta !== 0) {
      await User.findByIdAndUpdate(comment.author, { $inc: { karma: karmaDelta } });
    }

    return res.status(200).json({
      success: true,
      message: 'Vote recorded',
      data: {
        _id: comment._id,
        score: comment.score,
        upvotes: comment.upvotes,
        downvotes: comment.downvotes,
        userVote: nextVote,
      },
    });
  } catch (error) {
    return next(error);
  }
};
