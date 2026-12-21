
import { Schema, model, InferSchemaType } from "mongoose";

const activitySchema = new Schema(
  {
    bug: {
      type: Schema.Types.ObjectId,
      ref: "Bug",
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      enum: [
        "BUG_CREATED",
        "BUG_UPDATED",
        "STATUS_CHANGED",
        "BUG_ASSIGNED",
        "COMMENT_ADDED",
      ],
      required: true,
    },
    details: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: true }
);

export type ActivityType = InferSchemaType<typeof activitySchema>;

const Activity = model("Activity", activitySchema);

export default Activity;
