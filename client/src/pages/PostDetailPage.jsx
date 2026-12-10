import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Edit3, Trash2, MessageSquare } from 'lucide-react';
import { usePost } from '../hooks/usePost';
import { useComments } from '../hooks/useComments';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { deletePost, updatePost, votePost } from '../api/posts';
import { createComment } from '../api/comments';
import VoteButtons from '../components/VoteButtons';
import Badge from '../components/Badge';
import ThreadOverviewPanel from '../components/ThreadOverviewPanel';
import CommentTree from '../components/CommentTree';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatRelativeTime, parseApiError } from '../utils/formatters';

export default function PostDetailPage() {
  const { name, postId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const [commentFilter, setCommentFilter] = useState('all');
  const [highlightedId, setHighlightedId] = useState(null);
  const [commentBody, setCommentBody] = useState('');
  const [commentError, setCommentError] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  const [editingPost, setEditingPost] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deletingPost, setDeletingPost] = useState(false);

  const { post, setPost, overview, loading, error, refetch, refreshOverview } = usePost(postId);
  const {
    comments,
    loading: commentsLoading,
    error: commentsError,
    refetch: refetchComments,
  } = useComments(postId, commentFilter);

  const handleJumpToBranch = (commentId) => {
    const scrollAndHighlight = () => {
      const el = document.getElementById(`comment-${commentId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedId(commentId);
        setTimeout(() => {
          setHighlightedId((prev) => (prev === commentId ? null : prev));
        }, 2300);
      }
    };

    if (commentFilter !== 'all') {
      setCommentFilter('all');
      setTimeout(scrollAndHighlight, 250);
    } else {
      scrollAndHighlight();
    }
  };

  const handleVote = async (value) => {
    const updated = await votePost(post._id, value);
    setPost((prev) =>
      prev
        ? {
            ...prev,
            score: updated.score,
            upvotes: updated.upvotes,
            downvotes: updated.downvotes,
          }
        : prev
    );
    return updated;
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentBody.trim()) {
      setCommentError('Please write a comment before submitting.');
      return;
    }
    setCommentSubmitting(true);
    setCommentError('');
    try {
      await createComment(postId, { body: commentBody.trim() });
      setCommentBody('');
      addToast('Comment posted.');
      await Promise.all([refetchComments(), refreshOverview()]);
      setPost((prev) => (prev ? { ...prev, commentCount: (prev.commentCount || 0) + 1 } : prev));
    } catch (err) {
      const parsed = parseApiError(err, 'Unable to post comment');
      setCommentError(parsed.fieldErrors.body || parsed.message);
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (editTitle.trim().length < 3) {
      addToast('Title must be at least 3 characters.', 'error');
      return;
    }
    try {
      const updated = await updatePost(post._id, {
        title: editTitle.trim(),
        body: editBody.trim(),
      });
      setPost(updated);
      setEditingPost(false);
      addToast('Post updated.');
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to update post', 'error');
    }
  };

  const handleDeletePost = async () => {
    setDeletingPost(true);
    try {
      await deletePost(post._id);
      addToast('Post deleted.');
      navigate(`/r/${post.community?.name || name}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to delete post', 'error');
      setDeletingPost(false);
    }
  };

  if (loading) return <LoadingSkeleton variant="detail" />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;
  if (!post) return null;

  const isAuthor = user?._id && post.author?._id?.toString() === user._id.toString();
  const communityName = post.community?.name || name;

  return (
    <div className="space-y-5">
      <Link
        to={`/r/${communityName}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        Back to r/{communityName}
      </Link>

      {/* Main Post Article */}
      <article className="bg-sand/80 border border-sand rounded-2xl p-5 sm:p-6 shadow-soft flex gap-4">
        <div className="shrink-0">
          <VoteButtons
            initialScore={post.score}
            upvotes={post.upvotes || []}
            downvotes={post.downvotes || []}
            onVote={handleVote}
          />
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink/80">
            <Link to={`/r/${communityName}`} className="font-semibold text-burgundy hover:underline">
              r/{communityName}
            </Link>
            <span aria-hidden="true">•</span>
            <span>Posted by u/{post.author?.username || 'member'}</span>
            <span aria-hidden="true">•</span>
            <time dateTime={post.createdAt}>{formatRelativeTime(post.createdAt)}</time>
            {post.flair && <Badge variant="dusty">{post.flair}</Badge>}
            {post.status === 'removed' && <Badge variant="removed">Removed</Badge>}
          </div>

          {editingPost ? (
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label htmlFor="edit-post-title" className="block text-xs font-semibold text-burgundy mb-1">
                  Title
                </label>
                <input
                  id="edit-post-title"
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl bg-creme border border-sand px-3 py-2 text-sm text-ink"
                />
              </div>
              <div>
                <label htmlFor="edit-post-body" className="block text-xs font-semibold text-burgundy mb-1">
                  Body
                </label>
                <textarea
                  id="edit-post-body"
                  rows={5}
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  className="w-full rounded-xl bg-creme border border-sand px-3 py-2 text-sm text-ink"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full bg-burgundy text-creme text-xs font-semibold"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPost(false)}
                  className="px-4 py-1.5 rounded-full bg-creme text-ink text-xs font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-burgundy leading-snug">
                {post.title}
              </h1>

              {post.type === 'link' && post.url && (
                <a
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy bg-creme px-3.5 py-2 rounded-full border border-sand hover:bg-dusty/50 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  {post.url}
                </a>
              )}

              {post.type === 'image' && post.url && (
                <div className="rounded-xl overflow-hidden border border-sand bg-creme">
                  <img
                    src={post.url}
                    alt={post.title}
                    className="w-full max-h-[28rem] object-contain"
                  />
                </div>
              )}

              {post.body && (
                <p className="text-sm sm:text-base text-ink/95 leading-relaxed whitespace-pre-line">
                  {post.body}
                </p>
              )}
            </>
          )}

          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-ink/80">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <MessageSquare className="w-4 h-4 text-burgundy" aria-hidden="true" />
              {post.commentCount ?? comments.length} comments
            </span>
            {isAuthor && !editingPost && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditTitle(post.title);
                    setEditBody(post.body || '');
                    setEditingPost(true);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-creme hover:bg-dusty/70 text-ink font-medium"
                >
                  <Edit3 className="w-3.5 h-3.5 text-burgundy" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteOpen(true)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-creme hover:bg-dusty/70 text-burgundy font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </article>

      {/* ENHANCEMENT 1: Thread Overview Panel */}
      <ThreadOverviewPanel
        overview={overview}
        commentFilter={commentFilter}
        onFilterChange={setCommentFilter}
        onJumpToBranch={handleJumpToBranch}
      />

      {/* Add Comment Form */}
      <section className="bg-sand/75 border border-sand rounded-2xl p-5 shadow-soft">
        {isAuthenticated ? (
          <form onSubmit={handleAddComment} className="space-y-3">
            <label htmlFor="new-comment" className="block text-sm font-semibold text-burgundy">
              Add a thoughtful comment as u/{user?.username}
            </label>
            <textarea
              id="new-comment"
              rows={3}
              value={commentBody}
              onChange={(e) => {
                setCommentBody(e.target.value);
                if (commentError) setCommentError('');
              }}
              placeholder="Share your perspective..."
              className="w-full rounded-xl bg-creme border border-sand p-3 text-sm text-ink placeholder:text-ink/50"
            />
            {commentError && <p className="text-xs font-semibold text-burgundy">{commentError}</p>}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={commentSubmitting}
                className="px-5 py-2 rounded-full bg-burgundy text-creme text-xs font-semibold uppercase tracking-wider hover:bg-burgundy/90 disabled:opacity-60"
              >
                {commentSubmitting ? 'Posting...' : 'Post Comment'}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-ink/85">Sign in to join the conversation and reply.</p>
            <Link
              to="/login"
              className="inline-flex justify-center px-5 py-2 rounded-full bg-burgundy text-creme text-xs font-semibold uppercase tracking-wider"
            >
              Sign in to Comment
            </Link>
          </div>
        )}
      </section>

      {/* Comment Tree */}
      <section aria-label="Comments">
        {commentsLoading ? (
          <LoadingSkeleton count={3} />
        ) : commentsError ? (
          <ErrorMessage message={commentsError} onRetry={refetchComments} />
        ) : (
          <CommentTree
            comments={comments}
            postId={postId}
            opAuthorId={post.author?._id}
            highlightedId={highlightedId}
            onCommentChanged={async () => {
              await Promise.all([refetchComments(), refreshOverview()]);
            }}
          />
        )}
      </section>

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDeletePost}
        title="Delete post"
        message="Delete this post and all of its comments permanently?"
        confirmLabel="Delete Post"
        loading={deletingPost}
      />
    </div>
  );
}
