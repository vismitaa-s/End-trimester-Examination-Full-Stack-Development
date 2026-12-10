import { Link } from 'react-router-dom';
import { CopyCheck } from 'lucide-react';

export default function DuplicatePostWarning({ similarPosts = [] }) {
  if (!similarPosts || similarPosts.length === 0) return null;

  return (
    <aside
      aria-live="polite"
      className="bg-dusty/45 border border-burgundy/30 rounded-2xl p-4 space-y-2"
    >
      <div className="flex items-center gap-2 text-burgundy">
        <CopyCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
        <h3 className="text-xs font-bold uppercase tracking-wider">
          Similar discussions already exist
        </h3>
      </div>
      <ul className="space-y-1.5">
        {similarPosts.map((post) => (
          <li key={post._id} className="text-xs">
            <Link
              to={`/r/${post.community?.name || 'webdev'}/comments/${post._id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-burgundy hover:underline"
            >
              {post.title}
            </Link>
            <span className="text-ink/75 ml-2">
              in r/{post.community?.name} • {post.score} pts • {post.commentCount} comments
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
