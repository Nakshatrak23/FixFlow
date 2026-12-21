
import { useQuery } from "@tanstack/react-query";
import { getBugActivities } from "../services/bug.service";

interface BugActivityProps {
  bugId: string;
}

function BugActivity({ bugId }: BugActivityProps) {
  const { data: activities, isLoading, isError } = useQuery({
    queryKey: ["bug-activities", bugId],
    queryFn: () => getBugActivities(bugId),
  });

  return (
    <div className="bug-activity">
      <h3>Activity History</h3>

      {isLoading && <p>Loading activity...</p>}

      {isError && <p>Unable to load activity history.</p>}

      {activities?.map((activity) => (
        <div className="activity-item" key={activity._id}>
          <div className="activity-dot" />
          <div>
            <strong>{activity.action.replaceAll("_", " ")}</strong>
            <p>{activity.details}</p>
            <small>
              By {activity.user?.name || "Unknown user"} ·{" "}
              {new Date(activity.createdAt).toLocaleString()}
            </small>
          </div>
        </div>
      ))}

      {activities?.length === 0 && (
        <p className="empty-comments">No activity recorded yet.</p>
      )}
    </div>
  );
}

export default BugActivity;
