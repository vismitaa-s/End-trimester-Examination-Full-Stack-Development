import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Check } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { useToast } from '../context/ToastContext';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import Badge from '../components/Badge';
import { formatRelativeTime } from '../utils/formatters';

export default function NotificationsPage() {
  const { notifications, unreadCount, loading, markAsRead, markAllRead } = useNotifications();
  const { addToast } = useToast();

  const handleMarkAll = async () => {
    try {
      await markAllRead();
      addToast('All notifications marked as read.');
    } catch {
      addToast('Could not mark notifications as read.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-burgundy">
            Notifications
          </h1>
          <p className="text-sm text-ink/80">
            {unreadCount > 0
              ? `You have ${unreadCount} unread ${unreadCount === 1 ? 'alert' : 'alerts'}.`
              : 'You are all caught up.'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-burgundy text-creme text-xs font-semibold uppercase tracking-wider hover:bg-burgundy/90 transition-colors"
          >
            <CheckCheck className="w-4 h-4" aria-hidden="true" />
            Mark all read
          </button>
        )}
      </div>

      {loading && notifications.length === 0 ? (
        <LoadingSkeleton count={3} />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="When someone replies to your threads or comments, alerts will appear here."
        />
      ) : (
        <ul className="space-y-3">
          {notifications.map((n) => (
            <li
              key={n._id}
              className={`rounded-2xl p-4 border shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                n.isRead
                  ? 'bg-sand/55 border-sand'
                  : 'bg-dusty/45 border-burgundy/40'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Badge variant={n.isRead ? 'sand' : 'burgundy'}>
                    {n.type}
                  </Badge>
                  <time dateTime={n.createdAt} className="text-xs text-ink/75">
                    {formatRelativeTime(n.createdAt)}
                  </time>
                </div>
                <p className="text-sm font-medium text-ink">{n.message}</p>
                {n.link && (
                  <Link
                    to={n.link}
                    onClick={() => {
                      if (!n.isRead) markAsRead(n._id);
                    }}
                    className="inline-block text-xs font-semibold text-burgundy hover:underline"
                  >
                    Open thread →
                  </Link>
                )}
              </div>

              {!n.isRead && (
                <button
                  type="button"
                  onClick={() => markAsRead(n._id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-creme text-burgundy text-xs font-semibold border border-sand hover:bg-sand transition-colors shrink-0"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Mark read
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
