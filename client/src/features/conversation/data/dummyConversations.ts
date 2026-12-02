import type { DummyThread } from "../types/conversation.types";

export const QUICK_STARTER_PROMPTS = [
  "Summarize my active authentication session",
  "Draft an API design checklist for streaming chat",
  "Compare HttpOnly refresh cookies vs localStorage tokens",
] as const;

export const INITIAL_DUMMY_THREADS: DummyThread[] = [
  {
    id: "thread-welcome",
    title: "DownBot Workspace Overview",
    updatedAt: "Just now",
    preview:
      "Session verified. This dummy conversation workspace is ready for testing.",
    messages: [
      {
        id: "msg-welcome-1",
        role: "assistant",
        timestamp: "Now",
        content:
          "Welcome to DownBot. Your authenticated session is active, and you've landed on the dummy conversation feature.\n\nSend any prompt below or switch threads on the left to preview the interactive chat experience before wiring live Groq SSE streaming.",
      },
    ],
  },
  {
    id: "thread-auth-arch",
    title: "Auth & Token Custody Review",
    updatedAt: "12m ago",
    preview:
      "Access tokens stay in Redux memory while refresh cookies rotate on Express.",
    messages: [
      {
        id: "msg-auth-1",
        role: "user",
        timestamp: "12m ago",
        content: "How are DownBot sessions secured across reloads?",
      },
      {
        id: "msg-auth-2",
        role: "assistant",
        timestamp: "12m ago",
        content:
          "DownBot keeps short-lived Bearer access tokens strictly inside Redux memory (`authSlice.accessToken`) and stores hashed 7-day refresh tokens inside an `HttpOnly`, `SameSite=Lax` cookie rotated via `POST /api/auth/refreshToken`.",
      },
    ],
  },
  {
    id: "thread-stream-prep",
    title: "SSE Streaming Roadmap",
    updatedAt: "1h ago",
    preview:
      "Next milestone: connect composer to POST /api/conversation with Bearer auth.",
    messages: [
      {
        id: "msg-stream-1",
        role: "user",
        timestamp: "1h ago",
        content: "What's needed to switch from dummy replies to live AI chat?",
      },
      {
        id: "msg-stream-2",
        role: "assistant",
        timestamp: "1h ago",
        content:
          "Connect the composer submit action to `POST /api/conversation` using your Redux `accessToken` in the `Authorization: Bearer` header, then read the server-sent event stream (`data: { chunk }`) incrementally into the active thread.",
      },
    ],
  },
];
