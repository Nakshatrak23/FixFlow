
import Project from "../models/Project.js";
import User from "../models/User.js";
import type { CreateProjectInput } from "../validators/project.validator.js";

export const createProject = async (
  input: CreateProjectInput,
  userId: string
) => {
  const existingProject = await Project.findOne({
    key: input.key,
  });

  if (existingProject) {
    throw new Error("A project with this key already exists");
  }

  const project = await Project.create({
    name: input.name,
    description: input.description || "",
    key: input.key,
    owner: userId,
    members: [userId],
  });

  return project;
};

export const getProjectDevelopers = async (
  projectId: string,
  userId: string
) => {
  const project = await Project.findOne({
    _id: projectId,
    members: userId,
  });

  if (!project) {
    throw new Error("Project not found or access denied");
  }

  const developers = await User.find({
    _id: { $in: project.members },
    role: "DEVELOPER",
    isActive: true,
  }).select("name email role");

  return developers;
};
