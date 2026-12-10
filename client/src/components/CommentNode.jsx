import { useState } from 'react';
import { Reply, Edit3, Trash2, Pin, ChevronDown, ChevronRight } from 'lucide-react';
import VoteButtons from './VoteButtons';
import Badge from './Badge';
import ConfirmDialog from './ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { createComment, deleteComment, updateComment, voteComment } from '../api/comments';
import { formatRelativeTime } from '../utils/formatters';

export default function CommentNode({
  comment,
  postId,
  opAuthorId,
  highlightedId,
  depth = 0,
  onCommentChanged,
}) {
  const { user, isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const [collapsed, setCollapsed] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyBody, setReplyBody] = useState('');
  const [replyError, setReplyError] = useState('');
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(comment.body);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isAuthor = user?._id && comment.author?._id?.toString() === user._id.toString();
  const isOP = opAuthorId && comment.author?._id?.toString() === opAuthorId.toString();
  const isHighlighted = highlightedId === comment._id;

  const handleVote = async (value) => {
    return voteComment(comment._id, value);
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyBody.trim()) {
      setReplyError('Please enter a reply before posting.');
      return;
    }
    setSubmitting(true);
    setReplyError('');
    try {
      await createComment(postId, { body: replyBody.trim(), parentComment: comment._id });
      setReplyBody('');
      setReplyOpen(false);
      addToast('Reply added.');
      onCommentChanged();
    } catch (err) {
      setReplyError(err.response?.data?.message || 'Unable to post reply.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editBody.trim()) return;
    setSubmitting(true);
    try {
      await updateComment(comment._id, { body: editBody.trim() });
      setEditing(false);
      addToast('Comment updated.');
      onCommentChanged();
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to update comment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      await deleteComment(comment._id);
      setConfirmOpen(false);
      addToast('Comment deleted.');
      onCommentChanged();
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to delete comment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id={`comment-${comment._id}`}
      className={`rounded-2xl transition-colors ${
        depth > 0 ? 'ml-3 sm:ml-6 pl-3 sm:pl-4 border-l-2 border-sand' : ''
      } ${isHighlighted ? 'branch-highlight' : ''}`}
    >
      <div className="bg-sand/55 border border-sand/90 rounded-2xl p-3.5 sm:p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Expand comment thread' : 'Collapse comment thread'}
              className="p-0.5 rounded-full hover:bg-dusty/60 text-burgundy"
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            <span className="font-semibold text-burgundy">
              u/{comment.author?.username || 'member'}
            </span>
            {isOP && <Badge variant="burgundy">OP</Badge>}
            {comment.isPinned && (
              <Badge variant="dusty">
                <Pin className="w-3 h-3" aria-hidden="true" />
                Pinned
              </Badge>
            )}
            <time dateTime={comment.createdAt} className="text-ink/70">
              {formatRelativeTime(comment.createdAt)}
            </time>
          </div>
        </div>

        {!collapsed && (
          <>
            {editing ? (
              <form onSubmit={handleEditSubmit} className="space-y-2">
                <label htmlFor={`edit-${comment._id}`} className="sr-only">
                  Edit comment
                </label>
                <textarea
                  id={`edit-${comment._id}`}
                  rows={3}
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  className="w-full rounded-xl bg-creme border border-sand p-2.5 text-sm text-ink"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-3.5 py-1.5 rounded-full bg-burgundy text-creme text-xs font-semibold hover:bg-burgundy/90"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setEditBody(comment.body);
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-creme text-ink text-xs font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-sm text-ink/95 leading-relaxed whitespace-pre-line">
                {comment.body}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <VoteButtons
                orientation="horizontal"
                initialScore={comment.score}
                upvotes={comment.upvotes || []}
                downvotes={comment.downvotes || []}
                onVote={handleVote}
              />

              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => setReplyOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-creme/90 text-xs font-medium text-ink hover:bg-dusty/70 transition-colors"
                >
                  <Reply className="w-3.5 h-3.5 text-burgundy" aria-hidden="true" />
                  Reply
                </button>
              )}

              {isAuthor && !editing && (
                <>
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-creme/90 text-xs font-medium text-ink hover:bg-dusty/70 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-burgundy" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-creme/90 text-xs font-medium text-burgundy hover:bg-dusty/70 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </>
              )}
            </div>

            {replyOpen && (
              <form onSubmit={handleReplySubmit} className="pt-2 space-y-2">
                <label htmlFor={`reply-${comment._id}`} className="sr-only">
                  Reply to u/{comment.author?.username}
                </label>
                <textarea
                  id={`reply-${comment._id}`}
                  rows={2}
                  value={replyBody}
                  onChange={(e) => {
                    setReplyBody(e.target.value);
                    if (replyError) setReplyError('');
                  }}
                  placeholder={`Reply to u/${comment.author?.username}...`}
                  className="w-full rounded-xl bg-creme border border-sand p-2.5 text-sm text-ink placeholder:text-ink/50"
                />
                {replyError && <p className="text-xs font-medium text-burgundy">{replyError}</p>}
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-1.5 rounded-full bg-burgundy text-creme text-xs font-semibold hover:bg-burgundy/90 disabled:opacity-60"
                  >
                    {submitting ? 'Posting...' : 'Post Reply'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyOpen(false)}
                    className="px-3.5 py-1.5 rounded-full bg-creme text-ink text-xs font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>

      {!collapsed && comment.children?.length > 0 && (
        <div className="mt-2.5 space-y-2.5">
          {comment.children.map((child) => (
            <CommentNode
              key={child._id}
              comment={child}
              postId={postId}
              opAuthorId={opAuthorId}
              highlightedId={highlightedId}
              depth={depth + 1}
              onCommentChanged={onCommentChanged}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete comment"
        message="Delete this comment and any nested replies beneath it? This action cannot be undone."
        confirmLabel="Delete"
        loading={submitting}
      />
    </div>
  );
}
