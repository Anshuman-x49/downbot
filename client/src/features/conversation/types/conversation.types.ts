export type ConversationRole = "user" | "assistant";

export interface DummyMessage {
  id: string;
  role: ConversationRole;
  content: string;
  timestamp: string;
}

export interface DummyThread {
  id: string;
  title: string;
  updatedAt: string;
  preview: string;
  messages: DummyMessage[];
}
