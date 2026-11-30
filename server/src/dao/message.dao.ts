/** @file Provides database operations for stored conversation messages. */
import type { Types } from "mongoose";
import type { ContentBlock, MessageContent } from "@langchain/core/messages";
import messageModel, { type MessageRole } from "../models/message.model.js";

/** LangChain message content that can be normalized for database storage. */
type SerializableContent = MessageContent | Array<ContentBlock | ContentBlock.Text>;

/** Converts a LangChain MessageContent value to a plain string for storage. */
function serializeContent(content: SerializableContent): string {
  if (typeof content === "string") {
    return content;
  }
  return content
    .map((block) =>
      "text" in block && typeof block.text === "string"
        ? block.text
        : JSON.stringify(block),
    )
    .join("");
}

/** Persists a new message document in a conversation. */
async function createMessage({
  role,
  content,
  conversationId,
}: {
  role: MessageRole;
  content: SerializableContent;
  conversationId: Types.ObjectId | string;
}) {
  return messageModel.create({
    role,
    content: serializeContent(content),
    conversation: conversationId,
  });
}

/** Fetches message history for a conversation, oldest-first. */
async function listConversationMessages({
  conversationId,
}: {
  conversationId: Types.ObjectId | string;
}) {
  return messageModel.find({ conversation: conversationId }).exec();
}

export { createMessage, listConversationMessages };
