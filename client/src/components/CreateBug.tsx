
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createBug,
  getProjectDevelopers,
} from "../services/bug.service";

interface CreateBugProps {
  onClose: () => void;
}

const PROJECT_ID = "6b2828123b3abc4357610efc";

function CreateBug({ onClose }: CreateBugProps) {
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [assigneeId, setAssigneeId] = useState("");

  const { data: developers = [], isLoading: developersLoading } = useQuery({
    queryKey: ["project-developers", PROJECT_ID],
    queryFn: () => getProjectDevelopers(PROJECT_ID),
  });

  const mutation = useMutation({
    mutationFn: createBug,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bugs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      onClose();
    },
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    mutation.mutate({
      title,
      description,
      projectId: PROJECT_ID,
      priority: priority as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
      ...(assigneeId ? { assigneeId } : {}),
    });
  };

  return (
    <div className="modal-overlay">
      <form className="create-bug-form" onSubmit={handleSubmit}>
        <h2>Create New Bug</h2>
        <p>Report a new issue in your project.</p>

        <label>Bug Title</label>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Enter bug title"
          minLength={3}
          maxLength={150}
          required
        />

        <label>Description</label>
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Describe the issue..."
          maxLength={2000}
          required
        />

        <label>Priority</label>
        <select
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
        >
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="CRITICAL">Critical</option>
        </select>

        <label>Assign Developer (Optional)</label>
        <select
          value={assigneeId}
          onChange={(event) => setAssigneeId(event.target.value)}
        >
          <option value="">Unassigned</option>
          {developers.map((developer) => (
            <option key={developer._id} value={developer._id}>
              {developer.name} ({developer.email})
            </option>
          ))}
        </select>

        {developersLoading && <p>Loading developers...</p>}

        {mutation.isError && (
          <p className="login-error">
            {mutation.error instanceof Error
              ? mutation.error.message
              : "Unable to create bug. Please try again."}
          </p>
        )}

        <div className="form-actions">
          <button type="button" className="cancel-button" onClick={onClose}>
            Cancel
          </button>

          <button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Creating..." : "Create Bug"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateBug;
