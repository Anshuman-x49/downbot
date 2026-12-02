import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildDummyAssistantReply,
  buildThreadTitle,
} from "./conversation.utils";

describe("buildThreadTitle", () => {
  it("normalizes whitespace and falls back when blank", () => {
    assert.equal(buildThreadTitle("   "), "New conversation");
    assert.equal(buildThreadTitle("  Review   auth flow  "), "Review auth flow");
  });

  it("truncates long prompts with ellipsis at 42 characters", () => {
    const title = buildThreadTitle(
      "Design a scalable streaming architecture for multi-turn agent responses",
    );
    assert.equal(title.length <= 42, true);
    assert.equal(title.endsWith("..."), true);
  });
});

describe("buildDummyAssistantReply", () => {
  it("echoes a clean summary and marks the dummy preview boundary", () => {
    const reply = buildDummyAssistantReply("Explain token rotation");
    assert.match(reply, /Explain token rotation/);
    assert.match(reply, /POST \/api\/conversation/);
  });
});
