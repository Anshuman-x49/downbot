import mongoose from "mongoose";

export const MESSAGE_ROLES = Object.freeze(["user", "assistant", "tool"]);

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: MESSAGE_ROLES,
      requried: true,
    },
    content: {
      type: String,
      required: true,
    },
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "conversation",
      required: true,
    },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } },
);

messageSchema.index({ conversation: 1, createdAt: 1 });

const messageModel = mongoose.model("message", messageSchema);

export default messageModel;
