const ALLOWED_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

/**
 * Validates Markdown link targets so dangerous schemes such as `javascript:` or
 * `data:` are never rendered as clickable anchors.
 */
export function sanitizeMarkdownHref(
  href: string | null | undefined,
): string | undefined {
  if (!href) return undefined;
  const cleaned = href.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!cleaned) return undefined;

  if (cleaned.startsWith("#")) {
    return cleaned;
  }

  if (
    cleaned.startsWith("/") &&
    !cleaned.startsWith("//") &&
    !cleaned.startsWith("/\\")
  ) {
    return cleaned;
  }

  const normalizedForScheme = cleaned.replace(/\s+/g, "");
  if (!/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(normalizedForScheme)) {
    return undefined;
  }

  try {
    const parsed = new URL(normalizedForScheme);
    return ALLOWED_PROTOCOLS.has(parsed.protocol.toLowerCase())
      ? cleaned
      : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Extracts the fenced code block language label from a Remark `language-*` class.
 */
export function extractCodeLanguage(
  className: string | null | undefined,
): string | null {
  if (!className) return null;
  const match = className.match(/(?:^|\s)language-([a-zA-Z0-9_+#.-]+)/);
  if (!match?.[1]) return null;
  return match[1].toLowerCase();
}

/**
 * Strips the single trailing newline emitted on fenced code blocks before copying.
 */
export function stripTrailingCodeNewline(raw: string): string {
  return raw.replace(/\r?\n$/, "");
}
