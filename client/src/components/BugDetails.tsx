
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getBugById, updateBugStatus } from "../services/bug.service";
import BugComments from "./BugComments";
import BugActivity from "./BugActivity";

interface BugDetailsProps {
  bugId: string;
  onClose: () => void;
}

function BugDetails({ bugId, onClose }: BugDetailsProps) {
  const queryClient = useQueryClient();

  const { data: bug, isLoading, isError } = useQuery({
    queryKey: ["bug", bugId],
    queryFn: () => getBugById(bugId),
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => updateBugStatus(bugId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bug", bugId] });
      queryClient.invalidateQueries({ queryKey: ["bugs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["bug-activities", bugId] });
    },
  });

  if (isLoading) {
    return <div className="dashboard-message">Loading bug details...</div>;
  }

  if (isError || !bug) {
    return <div className="dashboard-message">Unable to load bug details.</div>;
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content bug-details-modal">
        <div className="modal-header">
          <h2>Bug Details</h2>
          <button onClick={onClose}>×</button>
        </div>

        <h3>{bug.title}</h3>
        <p>{bug.description}</p>

        <div className="bug-details-grid">
          <div>
            <strong>Project</strong>
            <span>{bug.project.name}</span>
          </div>
          <div>
            <strong>Reporter</strong>
            <span>{bug.reporter.name}</span>
          </div>
          <div>
            <strong>Assignee</strong>
            <span>{bug.assignee?.name || "Unassigned"}</span>
          </div>
          <div>
            <strong>Priority</strong>
            <span>{bug.priority}</span>
          </div>
          <div>
            <strong>Status</strong>
            <span>{bug.status.replace("_", " ")}</span>
          </div>
          <div>
            <strong>Created</strong>
            <span>{new Date(bug.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="status-update-section">
          <label htmlFor="bug-status">Update Status</label>
<select
  id="bug-status"
  value={bug.status}
  disabled={statusMutation.isPending}
  onChange={(event) => statusMutation.mutate(event.target.value)}
>
  <option value={bug.status}>
    Current: {bug.status.replace("_", " ")}
  </option>

  {(
    {
      OPEN: ["IN_PROGRESS"],
      IN_PROGRESS: ["IN_REVIEW", "OPEN"],
      IN_REVIEW: ["RESOLVED", "IN_PROGRESS"],
      RESOLVED: ["CLOSED", "REOPENED"],
      CLOSED: ["REOPENED"],
      REOPENED: ["IN_PROGRESS"],
    }[bug.status] || []
  ).map((status) => (
    <option key={status} value={status}>
      {status.replace("_", " ")}
    </option>
  ))}
</select>
          {statusMutation.isPending && <p>Updating status...</p>}

{statusMutation.isError && (
  <p className="comment-error">
    {String(
      (statusMutation.error as any)?.response?.data?.message ||
      statusMutation.error?.message ||
      "Status update failed"
    )}
  </p>
)}
        </div>

        <BugComments bugId={bug._id} />
        <BugActivity bugId={bug._id} />

        <button className="create-bug-button" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

export default BugDetails;
