
import BugDetails from "./BugDetails";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAllBugs } from "../services/bug.service";
import CreateBug from "./CreateBug";

function BugList() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [selectedBugId, setSelectedBugId] = useState<string | null>(null);
  const { data, isLoading, isError } = useQuery({
    queryKey: ["bugs", search, status, priority],
    queryFn: () => getAllBugs(search, status, priority),
  });

  if (isLoading) {
    return <div className="dashboard-message">Loading bugs...</div>;
  }

  if (isError || !data) {
    return (
      <div className="dashboard-message">
        Unable to load bugs. Please try again.
      </div>
    );
  }

  return (
    <section className="bug-list-section">
      <div className="bug-list-header">
        <div>
          <h2>Bug Management</h2>
          <p>View and track all reported issues.</p>
        </div>

        <div className="bug-list-actions">
          <span className="bug-count">
            {data.pagination.total} Total Bugs
          </span>

          <button
            className="create-bug-button"
            onClick={() => setShowCreateForm(true)}
          >
            + Create Bug
          </button>
        </div>
      </div>

      <div className="bug-filters">
        <input
          type="text"
          placeholder="Search bugs..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="IN_REVIEW">In Review</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
          <option value="REOPENED">Reopened</option>
        </select>

        <select
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="CRITICAL">Critical</option>
        </select>
      </div>

      <div className="bug-table-wrapper">
        <table className="bug-table">
          <thead>
            <tr>
              <th>Bug Title</th>
              <th>Project</th>
              <th>Reporter</th>
              <th>Priority</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {data.data.map((bug) => (
              <tr key={bug._id}>
                <td>
                  <strong
  className="clickable-bug-title"
  onClick={() => setSelectedBugId(bug._id)}
>
  {bug.title}
</strong>
                  <small>{bug.description}</small>
                </td>

                <td>{bug.project.key}</td>
                <td>{bug.reporter.name}</td>

                <td>
                  <span className={`priority-badge ${bug.priority.toLowerCase()}`}>
                    {bug.priority}
                  </span>
                </td>

                <td>
                  <span className={`status-badge ${bug.status.toLowerCase()}`}>
                    {bug.status.replace("_", " ")}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {data.data.length === 0 && (
          <p className="empty-bugs">No matching bugs found.</p>
        )}
      </div>

      {showCreateForm && (
        <CreateBug onClose={() => setShowCreateForm(false)} />
      )}
      {selectedBugId && (
  <BugDetails
    bugId={selectedBugId}
    onClose={() => setSelectedBugId(null)}
  />
)}
    </section>
  );
}

export default BugList;
