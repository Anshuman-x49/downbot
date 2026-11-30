/** @file Defines the conversation document schema and Mongoose model. */
import mongoose from "mongoose";

/** A conversation owned by a user, with its title and activity timestamps. */
export interface Conversation extends mongoose.Document {
  user: mongoose.Types.ObjectId;
  title: string;
  lastMessage: Date | null;
  createdAt: Date;
  lastUpdate: Date;
}

/** Stores conversation ownership, title, and last-message time. */
const conversationSchema = new mongoose.Schema<Conversation>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
      default: "New conversation",
    },
    lastMessage: {
      type: Date,
      default: null,
    },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "lastUpdate" } },
);

conversationSchema.index({ user: 1, lastMessage: 1 });

const conversationModel = mongoose.model<Conversation>(
  "conversation",
  conversationSchema,
);

export { conversationModel };
