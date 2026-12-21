import { createActivity } from "./activity.service.js";
import { Types } from "mongoose";
import Bug from "../models/Bug.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import type {
  CreateBugInput,
  UpdateBugInput,
} from "../validators/bug.validator.js";

interface GetAllBugsOptions {
  status?: string;
  priority?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const createBug = async (
  input: CreateBugInput,
  userId: string
) => {
  const project = await Project.findById(input.projectId);

  if (!project) {
    throw new Error("Project not found");
  }

  const isMember = project.members.some(
    (member) => String(member) === String(userId)
  );

  if (!isMember) {
    throw new Error("You are not a member of this project");
  }

  if (input.assigneeId) {
    const assignee = await User.findById(input.assigneeId);

    if (!assignee || !assignee.isActive) {
      throw new Error("Assigned user not found or inactive");
    }

    if (assignee.role !== "DEVELOPER") {
      throw new Error("Bugs can only be assigned to developers");
    }

    const isAssigneeMember = project.members.some(
      (member) => String(member) === String(input.assigneeId)
    );

    if (!isAssigneeMember) {
      throw new Error("Developer must belong to this project");
    }
  }

  const bug = await Bug.create({
    title: input.title,
    description: input.description,
    project: input.projectId,
    reporter: userId,
    assignee: input.assigneeId
      ? new Types.ObjectId(input.assigneeId)
      : null,
    priority: input.priority || "MEDIUM",
    dueDate: input.dueDate ? new Date(input.dueDate) : null,
  });

  await createActivity(
  String(bug._id),
  userId,
  "BUG_CREATED",
  `Created bug: ${bug.title}`
);

return bug;
};

export const getAllBugs = async (
  userId: string,
  options: GetAllBugsOptions = {}
) => {
  const projects = await Project.find({
    members: userId,
  }).select("_id");

  const projectIds = projects.map((project) => project._id);

  const filter: Record<string, any> = {
    project: { $in: projectIds },
  };

  if (options.status) {
    filter.status = options.status;
  }

  if (options.priority) {
    filter.priority = options.priority;
  }

  if (options.search) {
    const escapedSearch = options.search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.title = {
      $regex: escapedSearch,
      $options: "i",
    };
  }

  const page = Math.max(1, options.page || 1);
  const limit = Math.min(100, Math.max(1, options.limit || 10));
  const skip = (page - 1) * limit;

  const [bugs, total] = await Promise.all([
    Bug.find(filter)
      .populate("project", "name key")
      .populate("reporter", "name email")
      .populate("assignee", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    Bug.countDocuments(filter),
  ]);

  return {
    bugs,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getBugById = async (
  bugId: string,
  userId: string
) => {
  const bug = await Bug.findById(bugId)
    .populate("project", "name key")
    .populate("reporter", "name email")
    .populate("assignee", "name email");

  if (!bug) {
    throw new Error("Bug not found");
  }

  const project = await Project.findOne({
    _id: bug.project,
    members: userId,
  });

  if (!project) {
    throw new Error("You are not authorized to view this bug");
  }

  return bug;
};


export const updateBug = async (
  bugId: string,
  userId: string,
  input: UpdateBugInput
) => {
  const bug = await Bug.findById(bugId);

  if (!bug) {
    throw new Error("Bug not found");
  }

  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    throw new Error("User not found or inactive");
  }

  const project = await Project.findOne({
    _id: bug.project,
    members: userId,
  });

  if (!project) {
    throw new Error("You are not authorized to update this bug");
  }

  if (user.role === "REPORTER") {
    throw new Error("Reporters cannot edit bugs");
  }

  if (user.role === "DEVELOPER") {
    if (!bug.assignee || String(bug.assignee) !== userId) {
      throw new Error("Developers can only edit bugs assigned to them");
    }

    if (input.assigneeId !== undefined) {
      throw new Error("Developers cannot reassign bugs");
    }
  }

  if (user.role !== "ADMIN" && user.role !== "DEVELOPER") {
    throw new Error("You are not authorized to edit this bug");
  }

  if (input.assigneeId !== undefined && input.assigneeId !== null) {
    const assignee = await User.findById(input.assigneeId);

    if (!assignee || !assignee.isActive) {
      throw new Error("Assigned user not found or inactive");
    }

    if (assignee.role !== "DEVELOPER") {
      throw new Error("Bugs can only be assigned to developers");
    }

    const isAssigneeMember = project.members.some(
      (member) => String(member) === String(input.assigneeId)
    );

    if (!isAssigneeMember) {
      throw new Error("Developer must belong to this project");
    }
  }

  if (input.title !== undefined) bug.title = input.title;
  if (input.description !== undefined) bug.description = input.description;
  if (input.priority !== undefined) bug.priority = input.priority;

  if (input.assigneeId !== undefined) {
    bug.assignee = input.assigneeId
      ? new Types.ObjectId(input.assigneeId)
      : null;
  }

  if (input.dueDate !== undefined) {
    bug.dueDate = input.dueDate
      ? new Date(input.dueDate)
      : null;
  }

  await bug.save();

  await createActivity(
    String(bug._id),
    userId,
    "BUG_UPDATED",
    `Updated bug: ${bug.title}`
  );

  return bug;
};


export const updateBugStatus = async (
  bugId: string,
  userId: string,
  newStatus: string
) => {
  const bug = await Bug.findById(bugId);

  if (!bug) {
    throw new Error("Bug not found");
  }

  const user = await User.findById(userId);

  if (!user || !user.isActive) {
    throw new Error("User not found or inactive");
  }

  if (user.role === "REPORTER") {
    throw new Error("Reporters cannot change bug status");
  }

  if (user.role === "DEVELOPER") {
    if (!bug.assignee || String(bug.assignee) !== userId) {
      throw new Error("Developers can only update bugs assigned to them");
    }

    const project = await Project.findOne({
      _id: bug.project,
      members: userId,
    });

    if (!project) {
      throw new Error("You are not authorized to update this bug");
    }
  }

  if (user.role !== "ADMIN" && user.role !== "DEVELOPER") {
    throw new Error("You are not authorized to update this bug");
  }

  const allowedTransitions: Record<string, string[]> = {
    OPEN: ["IN_PROGRESS"],
    IN_PROGRESS: ["IN_REVIEW", "OPEN"],
    IN_REVIEW: ["RESOLVED", "IN_PROGRESS"],
    RESOLVED: ["CLOSED", "REOPENED"],
    CLOSED: ["REOPENED"],
    REOPENED: ["IN_PROGRESS"],
  };

  const allowedStatuses = allowedTransitions[bug.status] || [];

  if (!allowedStatuses.includes(newStatus)) {
    throw new Error(
      `Cannot change status from ${bug.status} to ${newStatus}`
    );
  }

  const previousStatus = bug.status;

  bug.status = newStatus as typeof bug.status;

  await bug.save();

  await createActivity(
    String(bug._id),
    userId,
    "STATUS_CHANGED",
    `Changed status from ${previousStatus} to ${newStatus}`
  );

  return bug;
};
