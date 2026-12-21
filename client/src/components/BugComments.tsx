
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getBugComments,
  addBugComment,
} from "../services/bug.service";

interface BugCommentsProps {
  bugId: string;
}

function BugComments({ bugId }: BugCommentsProps) {
  const [content, setContent] = useState("");
  const queryClient = useQueryClient();

  const { data: comments, isLoading, isError } = useQuery({
    queryKey: ["bug-comments", bugId],
    queryFn: () => getBugComments(bugId),
  });

  const mutation = useMutation({
    mutationFn: () => addBugComment(bugId, content.trim()),
    onSuccess: () => {
      setContent("");
      queryClient.invalidateQueries({
        queryKey: ["bug-comments", bugId],
      });
      queryClient.invalidateQueries({
        queryKey: ["bug-activities", bugId],
      });
    },
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!content.trim()) return;

    mutation.mutate();
  };

  return (
    <div className="bug-comments">
      <h3>Comments</h3>

      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write a comment..."
          rows={3}
        />

        <button
          type="submit"
          className="create-bug-button"
          disabled={!content.trim() || mutation.isPending}
        >
          {mutation.isPending ? "Posting..." : "Add Comment"}
        </button>
      </form>

      {mutation.isError && (
        <p className="comment-error">Unable to post comment.</p>
      )}

      {isLoading && <p>Loading comments...</p>}

      {isError && <p>Unable to load comments.</p>}

      {comments?.map((comment) => (
        <div className="comment-item" key={comment._id}>
          <strong>{comment.author.name}</strong>
          <small>
            {new Date(comment.createdAt).toLocaleString()}
          </small>
          <p>{comment.content}</p>
        </div>
      ))}

      {comments?.length === 0 && (
        <p className="empty-comments">No comments yet.</p>
      )}
    </div>
  );
}

export default BugComments;
