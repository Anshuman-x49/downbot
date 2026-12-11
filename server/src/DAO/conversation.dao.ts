/** @file Provides database operations for conversations. */
import type { Types } from "mongoose";
import { conversationModel } from "../models/conversation.model.js";

/** Fields required to create a conversation. */
interface CreateConversationInput {
  user: Types.ObjectId | string;
  title: string;
  lastMessage?: Date | null | undefined;
}

/** Creates a new conversation document. */
async function createConversation({
  user,
  title,
}: CreateConversationInput) {
  return conversationModel.create({ user, title });
}

/** Finds a conversation owned by a specific user. */
async function getConversationByIdAndUser({
  id,
  user,
}: {
  id: Types.ObjectId | string;
  user: Types.ObjectId | string;
}) {
  return conversationModel.findOne({ _id: id, user }).exec();
}

/** Lists all conversations belonging to a user, newest first. */
async function findConversationsByUser(userId: Types.ObjectId | string) {
  return conversationModel.find({ user: userId }).sort({ lastUpdate: -1 }).exec();
}

/** Updates the lastMessage timestamp on a conversation after a new message is added. */
async function updateConversationLastMessage({
  conversationId,
  timestamp,
}: {
  conversationId: Types.ObjectId | string;
  timestamp: Date;
}) {
  return conversationModel
    .findByIdAndUpdate(
      conversationId,
      { lastMessage: timestamp },
      { returnDocument: "after" },
    )
    .exec();
}

export {
  createConversation,
  getConversationByIdAndUser,
  findConversationsByUser,
  updateConversationLastMessage,
};
