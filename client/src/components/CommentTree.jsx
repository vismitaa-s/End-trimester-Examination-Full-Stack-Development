import { useMemo } from 'react';
import CommentNode from './CommentNode';
import EmptyState from './EmptyState';

/**
 * Build a nested tree from flat comments and render recursive CommentNodes.
 */
export default function CommentTree({
  comments = [],
  postId,
  opAuthorId,
  highlightedId,
  onCommentChanged,
}) {
  const tree = useMemo(() => {
    const byId = new Map();
    const roots = [];

    for (const c of comments) {
      byId.set(c._id.toString(), { ...c, children: [] });
    }

    for (const c of comments) {
      const node = byId.get(c._id.toString());
      const parentKey = c.parentComment ? c.parentComment.toString() : null;
      if (parentKey && byId.has(parentKey)) {
        byId.get(parentKey).children.push(node);
      } else {
        roots.push(node);
      }
    }

    return roots;
  }, [comments]);

  if (tree.length === 0) {
    return (
      <EmptyState
        title="No matching comments"
        description="Try switching the filter chip above or add the first comment below."
      />
    );
  }

  return (
    <div className="space-y-3">
      {tree.map((node) => (
        <CommentNode
          key={node._id}
          comment={node}
          postId={postId}
          opAuthorId={opAuthorId}
          highlightedId={highlightedId}
          onCommentChanged={onCommentChanged}
        />
      ))}
    </div>
  );
}
