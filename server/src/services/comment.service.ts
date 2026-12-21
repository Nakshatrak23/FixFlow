import { createActivity } from "./activity.service.js";
import Comment from "../models/Comment.js";
import Bug from "../models/Bug.js";
import Project from "../models/Project.js";
import type { CreateCommentInput } from "../validators/comment.validator.js";

export const createComment = async (
  bugId: string,
  userId: string,
  input: CreateCommentInput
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
    throw new Error("You are not authorized to comment on this bug");
  }

  const comment = await Comment.create({
  bug: bug._id,
  author: userId,
  content: input.content,
});

await createActivity(
  String(bug._id),
  userId,
  "COMMENT_ADDED",
  "Added a comment to the bug"
);

return comment.populate("author", "name email");
};

export const getBugComments = async (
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
    throw new Error("You are not authorized to view comments");
  }

  return Comment.find({ bug: bugId })
    .populate("author", "name email")
    .sort({ createdAt: 1 });
};
