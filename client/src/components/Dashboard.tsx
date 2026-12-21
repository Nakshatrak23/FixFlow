
import { useQuery } from "@tanstack/react-query";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { getDashboardStats } from "../services/dashboard.service";

const COLORS = ["#6366f1", "#f59e0b", "#06b6d4", "#22c55e", "#ef4444", "#a855f7"];

function Dashboard() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: getDashboardStats,
  });

  if (isLoading) {
    return <div className="dashboard-message">Loading dashboard...</div>;
  }

  if (isError || !data) {
    return (
      <div className="dashboard-message">
        Unable to load dashboard statistics. Please log in and try again.
      </div>
    );
  }

  const statusCards = [
    { label: "Open", value: data.statusCounts.open, color: "#6366f1" },
    { label: "In Progress", value: data.statusCounts.inProgress, color: "#f59e0b" },
    { label: "In Review", value: data.statusCounts.inReview, color: "#06b6d4" },
    { label: "Resolved", value: data.statusCounts.resolved, color: "#22c55e" },
    { label: "Closed", value: data.statusCounts.closed, color: "#64748b" },
    { label: "Reopened", value: data.statusCounts.reopened, color: "#ef4444" },
  ];

  const statusData = data.statusStats.map((item) => ({
    name: item._id.replace("_", " "),
    count: item.count,
  }));

  const priorityData = data.priorityStats.map((item) => ({
    name: item._id,
    value: item.count,
  }));

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="dashboard-subtitle">
            Track your project's bugs and progress.
          </p>
        </div>
        <div className="dashboard-date">
          <span>FIXFLOW</span>
          <strong>Project Overview</strong>
        </div>
      </header>

      <section className="stats-grid">
        <article className="stat-card total-card">
          <span>Total Bugs</span>
          <strong>{data.totalBugs}</strong>
          <small>Across your projects</small>
        </article>

        {statusCards.map((card) => (
          <article className="stat-card" key={card.label}>
            <span>{card.label}</span>
            <strong style={{ color: card.color }}>{card.value}</strong>
            <small>Current issues</small>
          </article>
        ))}
      </section>

      <section className="charts-grid">
        <article className="chart-card">
          <h2>Bugs by Status</h2>
          <p>Distribution of issues across workflow stages.</p>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="chart-card">
          <h2>Bugs by Priority</h2>
          <p>Understand the severity of reported issues.</p>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >
                  {priorityData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>
    </main>
  );
}

export default Dashboard;
