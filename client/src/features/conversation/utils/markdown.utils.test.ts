import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  extractCodeLanguage,
  sanitizeMarkdownHref,
  stripTrailingCodeNewline,
} from "./markdown.utils";

describe("sanitizeMarkdownHref", () => {
  it("allows http, https, mailto, relative paths, and hash anchors", () => {
    assert.equal(sanitizeMarkdownHref("https://example.com/docs"), "https://example.com/docs");
    assert.equal(sanitizeMarkdownHref("http://localhost:3000/test"), "http://localhost:3000/test");
    assert.equal(sanitizeMarkdownHref("mailto:team@downbot.ai"), "mailto:team@downbot.ai");
    assert.equal(sanitizeMarkdownHref("/conversation"), "/conversation");
    assert.equal(sanitizeMarkdownHref("#section-2"), "#section-2");
  });

  it("rejects dangerous schemes and protocol-relative bypasses", () => {
    assert.equal(sanitizeMarkdownHref("javascript:alert(1)"), undefined);
    assert.equal(sanitizeMarkdownHref("java\tscript:alert(1)"), undefined);
    assert.equal(sanitizeMarkdownHref("data:text/html,<script>alert(1)</script>"), undefined);
    assert.equal(sanitizeMarkdownHref("//evil.example"), undefined);
    assert.equal(sanitizeMarkdownHref("   "), undefined);
    assert.equal(sanitizeMarkdownHref(null), undefined);
  });
});

describe("code block helpers", () => {
  it("extracts language names cleanly", () => {
    assert.equal(extractCodeLanguage("language-TypeScript"), "typescript");
    assert.equal(extractCodeLanguage("hljs language-bash"), "bash");
    assert.equal(extractCodeLanguage(undefined), null);
  });

  it("strips only the trailing newline on fenced code blocks", () => {
    assert.equal(stripTrailingCodeNewline("const x = 1;\n"), "const x = 1;");
    assert.equal(stripTrailingCodeNewline("line1\nline2\n"), "line1\nline2");
  });
});
