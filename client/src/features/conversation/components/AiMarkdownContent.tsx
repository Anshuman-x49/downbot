"use client";

import {
  Children,
  isValidElement,
  memo,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { Check, Copy } from "lucide-react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  extractCodeLanguage,
  sanitizeMarkdownHref,
  stripTrailingCodeNewline,
} from "../utils/markdown.utils";

function extractTextFromNode(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractTextFromNode).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractTextFromNode(node.props.children);
  }
  return "";
}

function getCodeBlockMeta(children: ReactNode): {
  language: string | null;
  rawCode: string;
} {
  let language: string | null = null;
  Children.forEach(children, (child) => {
    if (
      language === null &&
      isValidElement<{ className?: string }>(child)
    ) {
      language = extractCodeLanguage(child.props.className);
    }
  });
  return {
    language,
    rawCode: stripTrailingCodeNewline(extractTextFromNode(children)),
  };
}

function MarkdownCodeBlock({
  children,
}: ComponentPropsWithoutRef<"pre">) {
  const { language, rawCode } = getCodeBlockMeta(children);
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopy = () => {
    if (!rawCode || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }
    void navigator.clipboard.writeText(rawCode).then(() => {
      setCopied(true);
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="my-4 rounded-xl overflow-hidden ring-1 ring-black/8 dark:ring-white/10 bg-light-surface-container-highest/60 dark:bg-dark-surface-container-lowest">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-black/8 dark:border-white/8 bg-light-surface-container/80 dark:bg-dark-surface-container-low/75">
        <span className="font-mono text-[11px] uppercase tracking-widest text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {language ?? "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-black/5 dark:hover:bg-white/6 transition-colors"
        >
          {copied ? (
            <>
              <Check strokeWidth={1.25} className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy strokeWidth={1.25} className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-6 text-light-on-surface dark:text-dark-on-surface [&_code]:bg-transparent [&_code]:p-0 [&_code]:rounded-none [&_code]:text-[length:inherit] [&_code]:text-inherit [&_code]:font-normal">
        {children}
      </pre>
    </div>
  );
}

const REMARK_PLUGINS = [remarkGfm];

const MARKDOWN_COMPONENTS: Components = {
  h1: ({ children }) => (
    <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mt-6 mb-2.5 first:mt-0 tracking-tight text-balance">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="font-headline text-[20px] leading-7 text-light-on-surface dark:text-dark-on-surface mt-5 mb-2 first:mt-0 tracking-tight text-balance">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="font-title text-title-lg font-semibold text-light-on-surface dark:text-dark-on-surface mt-4 mb-1.5 first:mt-0 text-balance">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="font-label text-body-lg font-semibold text-light-on-surface dark:text-dark-on-surface mt-3.5 mb-1 first:mt-0">
      {children}
    </h4>
  ),
  p: ({ children }) => (
    <p className="font-body text-[15.5px] leading-[1.72] text-light-on-surface/95 dark:text-dark-on-surface/95 mb-3.5 last:mb-0 text-pretty">
      {children}
    </p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface tracking-[-0.005em]">
      {children}
    </strong>
  ),
  em: ({ children }) => (
    <em className="italic text-light-on-surface/90 dark:text-dark-on-surface/90">
      {children}
    </em>
  ),
  del: ({ children }) => (
    <del className="line-through opacity-75">{children}</del>
  ),
  ul: ({ children, className }) => (
    <ul
      className={`my-3.5 first:mt-0 last:mb-0 pl-5 space-y-2 list-disc marker:text-light-primary dark:marker:text-dark-primary [&.contains-task-list]:list-none [&.contains-task-list]:pl-1 [&_ul]:my-1.5 [&_ol]:my-1.5 ${
        className ?? ""
      }`}
    >
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3.5 first:mt-0 last:mb-0 pl-5 space-y-2 list-decimal marker:font-mono marker:text-[0.85em] marker:text-light-on-surface-variant dark:marker:text-dark-on-surface-variant [&_ul]:my-1.5 [&_ol]:my-1.5">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="font-body text-[15.5px] leading-[1.7] pl-1 text-light-on-surface/95 dark:text-dark-on-surface/95 [&>p]:mb-1.5 [&>p:last-child]:mb-0">
      {children}
    </li>
  ),
  input: ({ type, checked }) => {
    if (type !== "checkbox") return null;
    return (
      <input
        type="checkbox"
        readOnly
        checked={Boolean(checked)}
        aria-label="Task item status"
        className="mr-2 align-middle accent-light-primary dark:accent-dark-primary rounded"
      />
    );
  },
  blockquote: ({ children }) => (
    <blockquote className="my-4 first:mt-0 last:mb-0 border-l-2 border-light-primary dark:border-dark-primary pl-4 py-0.5 italic text-light-on-surface-variant dark:text-dark-on-surface-variant [&>p:last-child]:mb-0">
      {children}
    </blockquote>
  ),
  code: ({ children, className }) => (
    <code
      className={`rounded-md bg-black/6 dark:bg-white/8 px-1.5 py-0.5 font-mono text-[0.875em] text-light-primary dark:text-dark-primary ${
        className ?? ""
      }`}
    >
      {children}
    </code>
  ),
  pre: MarkdownCodeBlock,
  a: ({ href, children }) => {
    const safeHref = sanitizeMarkdownHref(href);
    if (!safeHref) {
      return <span>{children}</span>;
    }
    const isExternal =
      safeHref.startsWith("http://") || safeHref.startsWith("https://");
    return (
      <a
        href={safeHref}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className="font-medium text-light-primary dark:text-dark-primary underline decoration-light-primary/55 dark:decoration-dark-primary/55 underline-offset-4 hover:decoration-light-primary dark:hover:decoration-dark-primary transition-colors"
      >
        {children}
      </a>
    );
  },
  table: ({ children }) => (
    <div className="my-4 first:mt-0 last:mb-0 overflow-x-auto rounded-xl ring-1 ring-black/8 dark:ring-white/10">
      <table className="w-full border-collapse text-left font-body text-body-md">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-light-surface-container dark:bg-dark-surface-container-low border-b border-black/8 dark:border-white/10">
      {children}
    </thead>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-black/6 dark:divide-white/8">
      {children}
    </tbody>
  ),
  th: ({ children }) => (
    <th className="px-3.5 py-2.5 font-label text-label-sm uppercase tracking-[0.06em] text-light-on-surface-variant dark:text-dark-on-surface-variant">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3.5 py-2.5 align-top text-light-on-surface/95 dark:text-dark-on-surface/95">
      {children}
    </td>
  ),
  hr: () => (
    <hr className="my-5 border-0 border-t border-black/8 dark:border-white/10" />
  ),
};

interface AiMarkdownContentProps {
  content: string;
}

function AiMarkdownContentComponent({ content }: AiMarkdownContentProps) {
  return (
    <div className="w-full max-w-full min-w-0 wrap-break-word">
      <Markdown
        remarkPlugins={REMARK_PLUGINS}
        components={MARKDOWN_COMPONENTS}
        urlTransform={(url) => sanitizeMarkdownHref(url) ?? ""}
      >
        {content}
      </Markdown>
    </div>
  );
}

export const AiMarkdownContent = memo(AiMarkdownContentComponent);
