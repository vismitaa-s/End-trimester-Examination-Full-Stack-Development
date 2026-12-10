import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  MessageSquare,
  Award,
  TrendingUp,
  Edit3,
  Trash2,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { fetchDashboardStats } from '../api/dashboard';
import { deletePost, updatePost } from '../api/posts';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import EmptyState from '../components/EmptyState';
import { formatRelativeTime, parseApiError } from '../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [editingPost, setEditingPost] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', body: '', status: 'active' });
  const [editErrors, setEditErrors] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load dashboard analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const openEditModal = (post) => {
    setEditingPost(post);
    setEditForm({
      title: post.title || '',
      body: post.body || '',
      status: post.status || 'active',
    });
    setEditErrors({});
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const localErrors = {};
    if (editForm.title.trim().length < 3) {
      localErrors.title = 'Title must be at least 3 characters.';
    }
    if (Object.keys(localErrors).length > 0) {
      setEditErrors(localErrors);
      return;
    }

    setSavingEdit(true);
    try {
      const updated = await updatePost(editingPost._id, {
        title: editForm.title.trim(),
        body: editForm.body.trim(),
        status: editForm.status,
      });

      setStats((prev) =>
        prev
          ? {
              ...prev,
              myPosts: prev.myPosts.map((p) => (p._id === updated._id ? updated : p)),
            }
          : prev
      );
      setEditingPost(null);
      addToast('Post updated successfully.');
    } catch (err) {
      const parsed = parseApiError(err, 'Unable to update post');
      setEditErrors(parsed.fieldErrors);
      addToast(parsed.message, 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePost(deleteTarget._id);
      setDeleteTarget(null);
      addToast('Post deleted from Threadly.');
      await loadStats();
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to delete post', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSkeleton count={4} />;
  if (error) return <ErrorMessage message={error} onRetry={loadStats} />;

  const myPosts = stats?.myPosts || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-burgundy">
            Creator Dashboard
          </h1>
          <p className="text-sm text-ink/80">
            Analytics and post management for u/{user?.username}.
          </p>
        </div>
        <Link
          to="/submit"
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-burgundy text-creme text-xs font-semibold uppercase tracking-wider hover:bg-burgundy/90 transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          New Post
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          label="Total Posts"
          value={stats?.postCount ?? 0}
          subtitle="Published & archived threads"
          icon={FileText}
        />
        <StatCard
          label="Comments Written"
          value={stats?.commentCount ?? 0}
          subtitle="Across all discussions"
          icon={MessageSquare}
        />
        <StatCard
          label="Total Karma"
          value={stats?.karma ?? 0}
          subtitle="Net upvotes earned"
          icon={Award}
        />
      </div>

      {/* Chart & Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section
          aria-label="7-day activity chart"
          className="lg:col-span-2 bg-sand/75 border border-sand rounded-2xl p-5 shadow-soft space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-bold text-burgundy">
              7-Day Activity
            </h2>
            <span className="text-xs text-ink/75">Posts & Comments per day</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.postsPerDay || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DBC4AC" />
                <XAxis dataKey="label" stroke="#2B1A1A" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#2B1A1A" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#EEE4DA',
                    borderColor: '#DBC4AC',
                    borderRadius: '12px',
                    color: '#2B1A1A',
                  }}
                />
                <Bar dataKey="posts" name="Posts" fill="#6D0E13" radius={[6, 6, 0, 0]} />
                <Bar dataKey="comments" name="Comments" fill="#C9A4A5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="space-y-4">
          {/* Top Communities */}
          <section className="bg-sand/75 border border-sand rounded-2xl p-5 shadow-soft space-y-3">
            <h2 className="font-editorial text-lg font-bold text-burgundy">
              Top Communities
            </h2>
            {stats?.topCommunities?.length > 0 ? (
              <ul className="space-y-2">
                {stats.topCommunities.map((c) => (
                  <li
                    key={c.name}
                    className="flex items-center justify-between text-xs bg-creme/80 border border-sand rounded-xl px-3 py-2"
                  >
                    <Link to={`/r/${c.name}`} className="font-semibold text-burgundy hover:underline">
                      r/{c.name}
                    </Link>
                    <span className="text-ink/80">
                      {c.posts}p • {c.comments}c
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-ink/75">No community activity yet.</p>
            )}
          </section>

          {/* Most Upvoted Post */}
          <section className="bg-sand/75 border border-sand rounded-2xl p-5 shadow-soft space-y-2">
            <div className="flex items-center gap-1.5 text-burgundy">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
              <h2 className="font-editorial text-base font-bold">Most Upvoted Post</h2>
            </div>
            {stats?.mostUpvotedPost ? (
              <div className="bg-creme/85 border border-sand rounded-xl p-3 space-y-1">
                <Link
                  to={`/r/${stats.mostUpvotedPost.community?.name || 'webdev'}/comments/${stats.mostUpvotedPost._id}`}
                  className="text-sm font-semibold text-burgundy hover:underline line-clamp-2"
                >
                  {stats.mostUpvotedPost.title}
                </Link>
                <p className="text-xs text-ink/75">
                  r/{stats.mostUpvotedPost.community?.name} • {stats.mostUpvotedPost.score} score •{' '}
                  {stats.mostUpvotedPost.commentCount} comments
                </p>
              </div>
            ) : (
              <p className="text-xs text-ink/75">Publish your first post to track top reach.</p>
            )}
          </section>
        </div>
      </div>

      {/* My Posts Management Table */}
      <section className="bg-sand/75 border border-sand rounded-2xl p-5 shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-bold text-burgundy">My Posts</h2>
          <span className="text-xs text-ink/75">{myPosts.length} total</span>
        </div>

        {myPosts.length === 0 ? (
          <EmptyState
            title="You haven’t posted yet"
            description="Draft your first thread with live community rule checking."
            action={
              <Link
                to="/submit"
                className="inline-flex px-4 py-2 rounded-full bg-burgundy text-creme text-xs font-semibold uppercase tracking-wider"
              >
                Create Post
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink/15 text-xs uppercase tracking-wider text-burgundy">
                  <th className="py-2.5 pr-4">Title</th>
                  <th className="py-2.5 pr-4">Community</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Score</th>
                  <th className="py-2.5 pr-4">Created</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {myPosts.map((post) => (
                  <tr key={post._id} className="hover:bg-creme/40 transition-colors">
                    <td className="py-3 pr-4 max-w-xs">
                      <Link
                        to={`/r/${post.community?.name || 'webdev'}/comments/${post._id}`}
                        className="font-semibold text-ink hover:text-burgundy hover:underline line-clamp-1"
                      >
                        {post.title}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-xs font-medium text-burgundy whitespace-nowrap">
                      r/{post.community?.name || 'general'}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      {post.status === 'removed' ? (
                        <Badge variant="removed">Removed</Badge>
                      ) : (
                        <Badge variant="sand">Active</Badge>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-xs font-semibold tabular-nums">{post.score}</td>
                    <td className="py-3 pr-4 text-xs text-ink/75 whitespace-nowrap">
                      {formatRelativeTime(post.createdAt)}
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(post)}
                          aria-label={`Edit post ${post.title}`}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-creme border border-sand text-xs font-medium text-ink hover:bg-dusty/70 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-burgundy" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(post)}
                          aria-label={`Delete post ${post.title}`}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-creme border border-sand text-xs font-medium text-burgundy hover:bg-dusty/70 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Post Modal */}
      <Modal
        isOpen={Boolean(editingPost)}
        onClose={() => setEditingPost(null)}
        title="Edit Post"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div>
            <label htmlFor="dash-edit-title" className="block text-xs font-semibold text-burgundy mb-1">
              Title
            </label>
            <input
              id="dash-edit-title"
              type="text"
              value={editForm.title}
              onChange={(e) => {
                setEditForm((prev) => ({ ...prev, title: e.target.value }));
                setEditErrors((prev) => ({ ...prev, title: '' }));
              }}
              className="w-full rounded-xl bg-sand/35 border border-sand px-3 py-2 text-sm text-ink"
            />
            {editErrors.title && (
              <p className="text-xs font-medium text-burgundy mt-1">{editErrors.title}</p>
            )}
          </div>

          <div>
            <label htmlFor="dash-edit-body" className="block text-xs font-semibold text-burgundy mb-1">
              Body
            </label>
            <textarea
              id="dash-edit-body"
              rows={4}
              value={editForm.body}
              onChange={(e) => setEditForm((prev) => ({ ...prev, body: e.target.value }))}
              className="w-full rounded-xl bg-sand/35 border border-sand px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label htmlFor="dash-edit-status" className="block text-xs font-semibold text-burgundy mb-1">
              Visibility Status
            </label>
            <select
              id="dash-edit-status"
              value={editForm.status}
              onChange={(e) => setEditForm((prev) => ({ ...prev, status: e.target.value }))}
              className="w-full rounded-xl bg-sand/35 border border-sand px-3 py-2 text-sm text-ink"
            >
              <option value="active">Active (visible in feeds)</option>
              <option value="removed">Removed (archived from feeds)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingPost(null)}
              className="px-4 py-2 rounded-full bg-sand text-ink text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingEdit}
              className="px-5 py-2 rounded-full bg-burgundy text-creme text-xs font-semibold uppercase tracking-wider disabled:opacity-60"
            >
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Post"
        message={`Permanently delete “${deleteTarget?.title || ''}” and all of its comments?`}
        confirmLabel="Delete Post"
        loading={deleting}
      />
    </div>
  );
}
