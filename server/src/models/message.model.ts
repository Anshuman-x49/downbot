/** @file Defines message roles and the Mongoose schema for conversation messages. */
import mongoose from "mongoose";

/** Roles that can be stored in a conversation history. */
export const MESSAGE_ROLES = Object.freeze([
  "user",
  "assistant",
  "tool",
] as const);

export type MessageRole = (typeof MESSAGE_ROLES)[number];

/** A message associated with a conversation and its author role. */
export interface IMessage extends mongoose.Document {
  role: MessageRole;
  content: string;
  conversation: mongoose.Types.ObjectId;
  createdAt: Date;
}

/** Stores message content and its conversation relationship. */
const messageSchema = new mongoose.Schema<IMessage>(
  {
    role: {
      type: String,
      enum: MESSAGE_ROLES,
      required: true,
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

const messageModel = mongoose.model<IMessage>("message", messageSchema);

export default messageModel;
