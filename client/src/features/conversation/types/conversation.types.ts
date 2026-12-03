export type ConversationRole = "user" | "assistant" | "tool";

export interface ConversationSummary {
  id: string;
  title: string;
  createdAt: string;
  lastMessage?: string | null;
}

export interface ConversationMessage {
  id: string;
  role: ConversationRole;
  content: string;
  createdAt: string;
}

export type AiMessageStatus = "pending" | "streaming" | "error";

export interface AiLatestMessage {
  conversationId: string;
  content: string;
  status: AiMessageStatus;
  error: string | null;
}

export interface ConversationState {
  conversation: ConversationSummary[];
  currentConversation: string | null;
  messages: Record<string, ConversationMessage[]>;
  aiLatestMessage: AiLatestMessage | null;
}

export interface RawConversationDto {
  id?: unknown;
  _id?: unknown;
  title?: unknown;
  createdAt?: unknown;
  lastUpdate?: unknown;
  lastMessage?: unknown;
}

export interface RawMessageDto {
  id?: unknown;
  _id?: unknown;
  role?: unknown;
  content?: unknown;
  createdAt?: unknown;
}

export type ConversationSseEvent =
  | { type: "meta"; conversationId: string; title: string }
  | { type: "chunk"; text: string }
  | { type: "error"; error: string };
