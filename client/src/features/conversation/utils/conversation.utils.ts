/**
 * Derives a compact sidebar title from the first user prompt.
 */
export function buildThreadTitle(prompt: string): string {
  const cleaned = prompt.trim().replace(/\s+/g, " ");
  if (!cleaned) return "New conversation";
  if (cleaned.length <= 42) return cleaned;
  return `${cleaned.slice(0, 39).trimEnd()}...`;
}

/**
 * Generates a deterministic dummy DownBot response while the live Groq SSE
 * endpoint (/api/conversation) is pending integration.
 */
export function buildDummyAssistantReply(prompt: string): string {
  const summary = prompt.trim().replace(/\s+/g, " ");
  return [
    `DownBot Preview received: "${summary.slice(0, 140)}${summary.length > 140 ? "..." : ""}"`,
    "",
    "This is a local dummy conversation thread confirming your authenticated session and redirect flow are active.",
    "Next step: connect this composer to POST /api/conversation for live Groq SSE streaming.",
  ].join("\n");
}
