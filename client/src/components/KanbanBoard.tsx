
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  DndContext,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  getAllBugs,
  updateBugStatus,
} from "../services/bug.service";
import type { Bug } from "../services/bug.service";

const columns = [
  { id: "OPEN", title: "Open" },
  { id: "IN_PROGRESS", title: "In Progress" },
  { id: "IN_REVIEW", title: "In Review" },
  { id: "RESOLVED", title: "Resolved" },
  { id: "CLOSED", title: "Closed" },
  { id: "REOPENED", title: "Reopened" },
];

function BugCard({ bug }: { bug: Bug }) {
  const { attributes, listeners, setNodeRef, transform } =
    useDraggable({ id: bug._id });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="kanban-bug-card"
    >
      <strong>{bug.title}</strong>
      <p>{bug.priority}</p>
      <small>
        {bug.assignee?.name || "Unassigned"}
      </small>
    </div>
  );
}

function KanbanColumn({
  id,
  title,
  bugs,
}: {
  id: string;
  title: string;
  bugs: Bug[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className="kanban-column"
      style={{
        background: isOver ? "#e8f0ff" : "#f5f6fa",
      }}
    >
      <h3>{title} ({bugs.length})</h3>

      {bugs.map((bug) => (
        <BugCard key={bug._id} bug={bug} />
      ))}
    </div>
  );
}

function KanbanBoard() {
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["bugs"],
    queryFn: () => getAllBugs(),
  });

  const mutation = useMutation({
    mutationFn: ({
      bugId,
      status,
    }: {
      bugId: string;
      status: string;
    }) => updateBugStatus(bugId, status),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bugs"] });
      queryClient.invalidateQueries({
        queryKey: ["dashboard-stats"],
      });
    },
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const bug = data?.data.find(
      (item) => item._id === active.id
    );

    if (!bug) return;

    const targetStatus = String(over.id);

    const allowedTransitions: Record<string, string[]> = {
  OPEN: ["IN_PROGRESS"],
  IN_PROGRESS: ["IN_REVIEW", "OPEN"],
  IN_REVIEW: ["RESOLVED", "IN_PROGRESS"],
  RESOLVED: ["CLOSED", "REOPENED"],
  CLOSED: ["REOPENED"],
  REOPENED: ["IN_PROGRESS"],
};

    if (
      !allowedTransitions[bug.status]?.includes(targetStatus)
    ) {
      return;
    }

    mutation.mutate({
      bugId: bug._id,
      status: targetStatus,
    });
  };

  if (isLoading) return <p>Loading Kanban board...</p>;
  if (isError) return <p>Unable to load Kanban board.</p>;

  const bugs = data?.data || [];

  return (
    <section className="kanban-section">
      <h2>Kanban Board</h2>

      {mutation.isError && (
        <p className="login-error">
          Status update failed. Check your permissions.
        </p>
      )}

      <DndContext onDragEnd={handleDragEnd}>
        <div className="kanban-board">
          {columns.map((column) => (
            <KanbanColumn
              key={column.id}
              id={column.id}
              title={column.title}
              bugs={bugs.filter(
                (bug) => bug.status === column.id
              )}
            />
          ))}
        </div>
      </DndContext>
    </section>
  );
}

export default KanbanBoard;
