
import Bug from "../models/Bug.js";
import Project from "../models/Project.js";

export const getDashboardStats = async (userId: string) => {
  const projects = await Project.find({
    members: userId,
  }).select("_id");

  const projectIds = projects.map((project) => project._id);

  const filter = {
    project: { $in: projectIds },
  };

  const [
    totalBugs,
    openBugs,
    inProgressBugs,
    inReviewBugs,
    resolvedBugs,
    closedBugs,
    reopenedBugs,
    priorityStats,
    statusStats,
  ] = await Promise.all([
    Bug.countDocuments(filter),

    Bug.countDocuments({ ...filter, status: "OPEN" }),

    Bug.countDocuments({ ...filter, status: "IN_PROGRESS" }),

    Bug.countDocuments({ ...filter, status: "IN_REVIEW" }),

    Bug.countDocuments({ ...filter, status: "RESOLVED" }),

    Bug.countDocuments({ ...filter, status: "CLOSED" }),

    Bug.countDocuments({ ...filter, status: "REOPENED" }),

    Bug.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$priority",
          count: { $sum: 1 },
        },
      },
    ]),

    Bug.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  return {
    totalBugs,
    statusCounts: {
      open: openBugs,
      inProgress: inProgressBugs,
      inReview: inReviewBugs,
      resolved: resolvedBugs,
      closed: closedBugs,
      reopened: reopenedBugs,
    },
    priorityStats,
    statusStats,
  };
};
