import { parseApiErrorPayload } from "@/features/auth/utils/auth.utils";
import type {
  ConversationMessage,
  ConversationRole,
  ConversationSseEvent,
  ConversationSummary,
  RawConversationDto,
  RawMessageDto,
} from "../types/conversation.types";

const VALID_ROLES = new Set<ConversationRole>(["user", "assistant", "tool"]);

function readNonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

/**
 * Extracts plain text from either a raw string or LangChain content-block array.
 */
export function extractStreamChunkText(chunk: unknown): string {
  if (typeof chunk === "string") {
    return chunk;
  }

  if (Array.isArray(chunk)) {
    return chunk
      .map((item) => {
        if (typeof item === "string") return item;
        if (
          typeof item === "object" &&
          item !== null &&
          "text" in item &&
          typeof (item as { text?: unknown }).text === "string"
        ) {
          return (item as { text: string }).text;
        }
        return "";
      })
      .join("");
  }

  return "";
}

/**
 * Normalizes Mongoose conversation documents (`_id` / `lastUpdate`) into slice summaries.
 */
export function normalizeConversation(
  raw: RawConversationDto,
): ConversationSummary | null {
  const id = readNonEmptyString(raw.id) ?? readNonEmptyString(raw._id);
  if (!id) return null;

  const title = readNonEmptyString(raw.title) ?? "New conversation";
  const createdAt =
    readNonEmptyString(raw.createdAt) ??
    readNonEmptyString(raw.lastUpdate) ??
    readNonEmptyString(raw.lastMessage) ??
    "";

  const lastMessage =
    typeof raw.lastMessage === "string" ? raw.lastMessage : null;

  return {
    id,
    title,
    createdAt,
    lastMessage,
  };
}

/**
 * Normalizes stored Express/Mongoose message records (`_id` -> `id`).
 */
export function normalizeConversationMessage(
  raw: RawMessageDto,
): ConversationMessage | null {
  const id = readNonEmptyString(raw.id) ?? readNonEmptyString(raw._id);
  const role =
    typeof raw.role === "string" && VALID_ROLES.has(raw.role as ConversationRole)
      ? (raw.role as ConversationRole)
      : null;

  if (!id || !role) return null;

  const content = extractStreamChunkText(raw.content);
  const createdAt =
    typeof raw.createdAt === "string" ? raw.createdAt : new Date().toISOString();

  return {
    id,
    role,
    content,
    createdAt,
  };
}

/**
 * Parses a single Server-Sent Event frame emitted by POST /api/conversation.
 */
export function parseSseFrame(rawFrame: string): ConversationSseEvent | null {
  const dataLines = rawFrame
    .split("\n")
    .map((line) => line.replace(/\r$/, ""))
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trimStart());

  if (dataLines.length === 0) return null;

  const rawPayload = dataLines.join("\n").trim();
  if (!rawPayload || rawPayload === "[DONE]") return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawPayload);
  } catch {
    return null;
  }

  if (typeof parsed !== "object" || parsed === null) return null;
  const record = parsed as Record<string, unknown>;

  if (typeof record.error === "string" && record.error.trim().length > 0) {
    return { type: "error", error: record.error };
  }

  if (typeof record.conversationId === "string") {
    return {
      type: "meta",
      conversationId: record.conversationId,
      title: readNonEmptyString(record.title) ?? "New conversation",
    };
  }

  if ("chunk" in record) {
    return {
      type: "chunk",
      text: extractStreamChunkText(record.chunk),
    };
  }

  return null;
}

/**
 * Incrementally decodes an SSE ReadableStream across chunk boundaries.
 */
export async function consumeSseEventStream(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  onEvent: (event: ConversationSseEvent) => void,
): Promise<void> {
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");

    let delimiterIndex = buffer.indexOf("\n\n");
    while (delimiterIndex !== -1) {
      const frame = buffer.slice(0, delimiterIndex);
      buffer = buffer.slice(delimiterIndex + 2);
      const event = parseSseFrame(frame);
      if (event) {
        onEvent(event);
      }
      delimiterIndex = buffer.indexOf("\n\n");
    }
  }

  buffer += decoder.decode().replace(/\r\n/g, "\n");
  if (buffer.trim().length > 0) {
    const trailingEvent = parseSseFrame(buffer);
    if (trailingEvent) {
      onEvent(trailingEvent);
    }
  }
}

/**
 * Extracts a clean user-facing error message from a failed non-stream HTTP response.
 */
export async function parseStreamHttpError(
  response: Response,
): Promise<string> {
  try {
    const body = await response.json();
    return parseApiErrorPayload(body, response.status, response.statusText)
      .message;
  } catch {
    return parseApiErrorPayload(null, response.status, response.statusText)
      .message;
  }
}
