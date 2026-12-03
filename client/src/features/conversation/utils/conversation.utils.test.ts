import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  consumeSseEventStream,
  extractStreamChunkText,
  normalizeConversation,
  normalizeConversationMessage,
  parseSseFrame,
} from "./conversation.utils";

describe("conversation API normalizers", () => {
  it("normalizes Mongo _id conversation documents into slice items", () => {
    const normalized = normalizeConversation({
      _id: "66f1c0",
      title: "Architecture review",
      createdAt: "2026-12-03T10:00:00.000Z",
      lastMessage: "2026-12-03T10:05:00.000Z",
    });

    assert.deepEqual(normalized, {
      id: "66f1c0",
      title: "Architecture review",
      createdAt: "2026-12-03T10:00:00.000Z",
      lastMessage: "2026-12-03T10:05:00.000Z",
    });
    assert.equal(normalizeConversation({ title: "Missing id" }), null);
  });

  it("normalizes stored messages with string or content-block arrays", () => {
    const msg = normalizeConversationMessage({
      _id: "m-1",
      role: "assistant",
      content: [{ text: "Hello " }, { text: "world" }],
      createdAt: "2026-12-03T10:01:00.000Z",
    });

    assert.deepEqual(msg, {
      id: "m-1",
      role: "assistant",
      content: "Hello world",
      createdAt: "2026-12-03T10:01:00.000Z",
    });
    assert.equal(
      normalizeConversationMessage({ _id: "m-2", role: "invalid", content: "hi" }),
      null,
    );
  });

  it("extracts text safely from string and block arrays", () => {
    assert.equal(extractStreamChunkText("delta"), "delta");
    assert.equal(extractStreamChunkText([{ text: "a" }, "b"]), "ab");
    assert.equal(extractStreamChunkText(null), "");
  });
});

describe("SSE frame & stream parser", () => {
  it("parses meta, chunk, and error SSE frames", () => {
    assert.deepEqual(
      parseSseFrame('data: {"conversationId":"c1","title":"Test Chat"}'),
      { type: "meta", conversationId: "c1", title: "Test Chat" },
    );
    assert.deepEqual(parseSseFrame('data: {"chunk":"hello "}'), {
      type: "chunk",
      text: "hello ",
    });
    assert.deepEqual(parseSseFrame('data: {"error":"Stream failed"}'), {
      type: "error",
      error: "Stream failed",
    });
    assert.equal(parseSseFrame("data: [DONE]"), null);
  });

  it("buffers split TCP chunks cleanly across frame delimiters", async () => {
    const encoder = new TextEncoder();
    const parts = [
      'data: {"conversationId":"c-9",',
      '"title":"Split Title"}\r\n\r\ndata: {"chunk":"Hi',
      ' there"}\n\n',
    ];
    let index = 0;

    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (index < parts.length) {
          controller.enqueue(encoder.encode(parts[index++]));
        } else {
          controller.close();
        }
      },
    });

    const events: unknown[] = [];
    await consumeSseEventStream(stream.getReader(), (event) => events.push(event));

    assert.deepEqual(events, [
      { type: "meta", conversationId: "c-9", title: "Split Title" },
      { type: "chunk", text: "Hi there" },
    ]);
  });
});
