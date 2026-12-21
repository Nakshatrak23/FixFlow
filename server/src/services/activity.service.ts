
import Activity from "../models/Activity.js";
import Bug from "../models/Bug.js";
import Project from "../models/Project.js";

export const createActivity = async (
  bugId: string,
  userId: string,
  action:
    | "BUG_CREATED"
    | "BUG_UPDATED"
    | "STATUS_CHANGED"
    | "BUG_ASSIGNED"
    | "COMMENT_ADDED",
  details: string
) => {
  return Activity.create({
    bug: bugId,
    user: userId,
    action,
    details,
  });
};

export const getBugActivities = async (
  bugId: string,
  userId: string
) => {
  const bug = await Bug.findById(bugId);

  if (!bug) {
    throw new Error("Bug not found");
  }

  const project = await Project.findOne({
    _id: bug.project,
    members: userId,
  });

  if (!project) {
    throw new Error("You are not authorized to view activities");
  }

  return Activity.find({ bug: bugId })
    .populate("user", "name email")
    .sort({ createdAt: -1 });
};
