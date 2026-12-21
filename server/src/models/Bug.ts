
import { Schema, model, InferSchemaType } from "mongoose";

const bugSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 150,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    reporter: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignee: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    status: {
      type: String,
      enum: [
        "OPEN",
        "IN_PROGRESS",
        "IN_REVIEW",
        "RESOLVED",
        "CLOSED",
        "REOPENED",
      ],
      default: "OPEN",
    },
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      default: "MEDIUM",
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

bugSchema.index({ project: 1, status: 1 });
bugSchema.index({ assignee: 1, priority: 1 });

export type BugType = InferSchemaType<typeof bugSchema>;

const Bug = model("Bug", bugSchema);

export default Bug;
