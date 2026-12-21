
import { Schema, model, InferSchemaType } from "mongoose";

const commentSchema = new Schema(
  {
    bug: {
      type: Schema.Types.ObjectId,
      ref: "Bug",
      required: true,
      index: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 2000,
    },
  },
  { timestamps: true }
);

export type CommentType = InferSchemaType<typeof commentSchema>;

const Comment = model("Comment", commentSchema);

export default Comment;
