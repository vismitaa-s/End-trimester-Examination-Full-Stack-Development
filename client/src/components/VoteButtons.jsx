import { useEffect, useState } from 'react';
import { ArrowBigUp, ArrowBigDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function VoteButtons({
  initialScore = 0,
  upvotes = [],
  downvotes = [],
  onVote,
  orientation = 'vertical',
}) {
  const { user, isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const deriveVote = () => {
    if (!user?._id) return 0;
    const uid = user._id.toString();
    if (upvotes.some((id) => (id?._id || id)?.toString() === uid)) return 1;
    if (downvotes.some((id) => (id?._id || id)?.toString() === uid)) return -1;
    return 0;
  };

  const [score, setScore] = useState(initialScore);
  const [userVote, setUserVote] = useState(deriveVote);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setScore(initialScore);
  }, [initialScore]);

  useEffect(() => {
    setUserVote(deriveVote());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id, upvotes, downvotes]);

  const handleVote = async (targetValue) => {
    if (!isAuthenticated) {
      addToast('Please sign in to vote on discussions.', 'info');
      return;
    }
    if (pending) return;

    const prevScore = score;
    const prevVote = userVote;
    const nextVote = prevVote === targetValue ? 0 : targetValue;
    const delta = nextVote - prevVote;

    // Optimistic update
    setUserVote(nextVote);
    setScore(prevScore + delta);
    setPending(true);

    try {
      const updated = await onVote(targetValue);
      if (updated && typeof updated.score === 'number') {
        setScore(updated.score);
        setUserVote(updated.userVote ?? nextVote);
      }
    } catch (err) {
      // Roll back on failure
      setUserVote(prevVote);
      setScore(prevScore);
      addToast(err.response?.data?.message || 'Vote failed. Changes reverted.', 'error');
    } finally {
      setPending(false);
    }
  };

  const containerClass =
    orientation === 'horizontal'
      ? 'inline-flex items-center gap-1.5 bg-creme/90 border border-sand rounded-full px-2 py-1'
      : 'flex flex-col items-center gap-1 bg-creme/85 border border-sand rounded-2xl px-1.5 py-2';

  return (
    <div className={containerClass} role="group" aria-label="Vote controls">
      <button
        type="button"
        onClick={() => handleVote(1)}
        aria-label="Upvote"
        aria-pressed={userVote === 1}
        className={`p-1 rounded-full transition-colors ${
          userVote === 1
            ? 'bg-burgundy text-creme'
            : 'text-ink hover:bg-dusty/60 hover:text-burgundy'
        }`}
      >
        <ArrowBigUp className={`w-5 h-5 ${userVote === 1 ? 'fill-current' : ''}`} />
      </button>

      <span
        className={`text-xs font-bold tabular-nums px-1 ${
          userVote === 1 ? 'text-burgundy' : userVote === -1 ? 'text-ink/70' : 'text-ink'
        }`}
      >
        {score}
      </span>

      <button
        type="button"
        onClick={() => handleVote(-1)}
        aria-label="Downvote"
        aria-pressed={userVote === -1}
        className={`p-1 rounded-full transition-colors ${
          userVote === -1
            ? 'bg-ink text-creme'
            : 'text-ink/80 hover:bg-dusty/60 hover:text-burgundy'
        }`}
      >
        <ArrowBigDown className={`w-5 h-5 ${userVote === -1 ? 'fill-current' : ''}`} />
      </button>
    </div>
  );
}
