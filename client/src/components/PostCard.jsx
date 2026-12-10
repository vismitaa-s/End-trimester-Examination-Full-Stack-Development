import { Link } from 'react-router-dom';
import { MessageSquare, ExternalLink, Pin, Image as ImageIcon } from 'lucide-react';
import VoteButtons from './VoteButtons';
import Badge from './Badge';
import { votePost } from '../api/posts';
import { formatRelativeTime } from '../utils/formatters';

export default function PostCard({ post, onVoted }) {
  const communityName = post.community?.name || 'general';
  const postUrl = `/r/${communityName}/comments/${post._id}`;

  const handleVote = async (value) => {
    const result = await votePost(post._id, value);
    if (onVoted) onVoted(post._id, result);
    return result;
  };

  return (
    <article className="bg-sand/75 border border-sand rounded-2xl p-4 sm:p-5 shadow-soft hover:border-dusty transition-colors flex gap-3 sm:gap-4">
      {/* Left Vote Rail */}
      <div className="shrink-0">
        <VoteButtons
          initialScore={post.score}
          upvotes={post.upvotes || []}
          downvotes={post.downvotes || []}
          onVote={handleVote}
        />
      </div>

      {/* Main Content */}
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink/80">
          <Link
            to={`/r/${communityName}`}
            className="font-semibold text-burgundy hover:underline"
          >
            r/{communityName}
          </Link>
          <span aria-hidden="true">•</span>
          <span>Posted by u/{post.author?.username || 'member'}</span>
          <span aria-hidden="true">•</span>
          <time dateTime={post.createdAt} title={new Date(post.createdAt).toLocaleString()}>
            {formatRelativeTime(post.createdAt)}
          </time>
          {post.isPinned && (
            <Badge variant="burgundy">
              <Pin className="w-3 h-3" aria-hidden="true" />
              Pinned
            </Badge>
          )}
          {post.flair && <Badge variant="dusty">{post.flair}</Badge>}
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-semibold text-burgundy leading-snug">
          <Link to={postUrl} className="hover:underline">
            {post.title}
          </Link>
        </h2>

        {post.type === 'link' && post.url && (
          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy bg-creme px-3 py-1.5 rounded-full border border-sand hover:bg-dusty/50 transition-colors max-w-full truncate"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{post.url}</span>
          </a>
        )}

        {post.type === 'image' && post.url && (
          <div className="rounded-xl overflow-hidden border border-sand bg-creme max-h-72 flex items-center justify-center">
            <img
              src={post.url}
              alt={post.title}
              className="w-full max-h-72 object-cover"
              loading="lazy"
            />
          </div>
        )}

        {post.body && (
          <p className="text-sm text-ink/90 leading-relaxed line-clamp-3">{post.body}</p>
        )}

        <div className="pt-1 flex items-center gap-4 text-xs font-medium text-ink/80">
          <Link
            to={postUrl}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-creme/90 hover:bg-dusty/70 text-ink transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5 text-burgundy" aria-hidden="true" />
            <span>
              {post.commentCount ?? 0} {post.commentCount === 1 ? 'comment' : 'comments'}
            </span>
          </Link>
          {post.type === 'image' && (
            <span className="inline-flex items-center gap-1 text-ink/70">
              <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
              Image
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
