/** @file Handles conversation requests and streams generated assistant replies. */
import type { NextFunction, Request, Response } from "express";
import { generateTitle } from "../services/ai/title.service.js";
import {
  createConversation,
  findConversationsByUser,
  getConversationByIdAndUser,
  updateConversationLastMessage,
} from "../DAO/conversation.dao.js";
import AppError from "../utils/api/AppError.js";
import { createMessage, listConversationMessages } from "../DAO/message.dao.js";
import {
  AIMessage,
  AIMessageChunk,
  HumanMessage,
  SystemMessage,
} from "@langchain/core/messages";
import { agent } from "../services/ai/main.service.js";
import sendSuccess from "../utils/api/ApiResponse.js";

/**
 * Adds the user's message to a conversation and streams the assistant response.
 * Creates a conversation when the request does not include an existing one.
 */
async function handleMessage(req: Request, res: Response, next: NextFunction) {
  const { content, conversation: id } = req.body;

  const user = req.user?.userId;
  if (!user) {
    return next(new AppError(401, "Unauthorized"));
  }

  let conversation;

  /** Create a conversation for first messages; otherwise enforce ownership. */
  if (!id) {
    const { title } = await generateTitle(content);
    conversation = await createConversation({ user, title });
  } else {
    conversation = await getConversationByIdAndUser({ id, user });
    if (!conversation) {
      return next(new AppError(404, "conversation not found"));
    }
  }

  /** Rebuild the model history from the stored user and assistant messages. */
  const messages = (
    await listConversationMessages({ conversationId: conversation._id })
  ).flatMap<HumanMessage | AIMessage>((msg) => {
    if (msg.role === "user") {
      return [new HumanMessage(msg.content)];
    } else if (msg.role === "assistant") {
      return [new AIMessage(msg.content)];
    }
    return [];
  });

  messages.push(new HumanMessage(content));

  /** Save the prompt first so a stream failure does not lose the user's message. */
  await createMessage({
    role: "user",
    content,
    conversationId: conversation._id,
  });

  const streamMode = "messages";
  const stream = await agent.stream(
    {
      messages: [
        new SystemMessage(`
        - You are DownBot. Give short, simple answers.
        - Use numbered points for the answer.
        - Group different topics into separate labeled sections.
        - Keep one idea per point and use only the points needed.
        - Avoid long paragraphs, introductions, repetition, Markdown formatting, and unnecessary details.
        - current date: ${new Date().toISOString()}
        `),
        ...messages,
      ],
    },
    {
      streamMode,
      configurable: {
        userId: user,
      },
    },
  );

  /** Configure the response as a server-sent event stream. */
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  let clientGone = false;
  res.on("close", () => {
    if (!res.writableEnded) {
      clientGone = true;
    }
  });

  res.write(
    `data: ${JSON.stringify({
      conversationId: conversation.id,
      title: conversation.title,
    })}\n\n`,
  );

  let aiChunk: AIMessageChunk | null = null;
  try {
    /** Forward each generated chunk and accumulate it for conversation history. */
    for await (const [chunk] of stream) {
      if (chunk instanceof AIMessageChunk) {
        if (clientGone) {
          break;
        }
        if (aiChunk == null) {
          aiChunk = chunk as AIMessageChunk;
        } else {
          aiChunk = aiChunk.concat(chunk as AIMessageChunk);
        }
        res.write(`data: ${JSON.stringify({ chunk: chunk.content })}\n\n`);
      }
    }
  } catch (streamError) {
    console.error("Stream error:", streamError);
    if (!res.writableEnded && !clientGone) {
      res.write(`data: ${JSON.stringify({ error: "Stream failed" })}\n\n`);
    }
  } finally {
    if (!res.writableEnded) {
      res.end();
    }
  }

  if (aiChunk !== null) {
    try {
      /** Persist the completed assistant response and refresh conversation activity. */
      await createMessage({
        role: "assistant",
        content: aiChunk.content,
        conversationId: conversation._id,
      });
      await updateConversationLastMessage({
        conversationId: conversation._id,
        timestamp: new Date(),
      });
    } catch (persistError) {
      console.error("Failed to persist assistant message:", persistError);
    }
  }
}

/** Retrieves all conversations for the authenticated user, sorted by last activity. */
async function getAllConversations(req: Request, res: Response) {
  /** Only return conversations associated with the authenticated account. */
  const userId = req.user?.userId;
  if (!userId) {
    throw new AppError(401, "Unauthorized");
  }
  const coversations = await findConversationsByUser(userId);
  return sendSuccess({
    res,
    statusCode: 200,
    message: "Conversations retrieved successfully",
    data: coversations,
  });
}

/** Retrieves all messages for a specific conversation, ensuring the user owns it. */
async function getConversationMessages(
  req: Request<{ conversationId: string }>,
  res: Response,
  next: NextFunction,
) {
  /** Require an authenticated user before checking conversation ownership. */
  const userId = req.user?.userId;
  if (!userId) {
    return next(new AppError(401, "Unauthorized"));
  }

  const { conversationId } = req.params;

  /** Confirm ownership before returning any messages for this conversation. */
  const conversation = await getConversationByIdAndUser({
    id: conversationId,
    user: userId,
  });

  if (!conversation) {
    return next(new AppError(404, "Conversation not found"));
  }

  const messages = (await listConversationMessages({ conversationId })).filter(
    (msg) => msg.role !== "tool",
  );

  return sendSuccess({
    res,
    statusCode: 200,
    message: "Messages retrieved successfully",
    data: {
      messages,
    },
  });
}
export { handleMessage, getAllConversations, getConversationMessages };
