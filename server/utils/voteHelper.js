/**
 * Apply an upvote (1), downvote (-1), or vote removal (0) to a Post or Comment document.
 * Mutates the document's upvotes/downvotes/score and returns the karma delta for the author.
 */
function applyVote(doc, userId, value) {
  const userIdStr = userId.toString();
  const wasUpvoted = doc.upvotes.some((id) => id.toString() === userIdStr);
  const wasDownvoted = doc.downvotes.some((id) => id.toString() === userIdStr);
  const oldVote = wasUpvoted ? 1 : wasDownvoted ? -1 : 0;

  // Toggle off if the user clicks the same active vote button
  const nextVote = value === oldVote ? 0 : value;

  doc.upvotes = doc.upvotes.filter((id) => id.toString() !== userIdStr);
  doc.downvotes = doc.downvotes.filter((id) => id.toString() !== userIdStr);

  if (nextVote === 1) {
    doc.upvotes.push(userId);
  } else if (nextVote === -1) {
    doc.downvotes.push(userId);
  }

  doc.score = doc.upvotes.length - doc.downvotes.length;
  const karmaDelta = nextVote - oldVote;

  return { nextVote, karmaDelta };
}

module.exports = { applyVote };
