"use client";

/**
 * Re-exports from the npm streamdown package with custom default components
 * that match our design system.
 */

import type { Element } from "hast";
import type { ComponentType, JSX } from "react";
import { memo, useContext } from "react";
import {
  parseMarkdownIntoBlocks as npmParseMarkdownIntoBlocks,
  Streamdown as NpmStreamdown,
  StreamdownContext,
  type StreamdownContextType,
  type StreamdownProps as NpmStreamdownProps,
} from "streamdown";
import { cn } from "./utils";

// ============================================================================
// Types (re-export compatible types)
// ============================================================================

export type ExtraProps = { node?: Element | undefined };

export type Components = {
  [Key in keyof JSX.IntrinsicElements]?:
    | ComponentType<JSX.IntrinsicElements[Key] & ExtraProps>
    | keyof JSX.IntrinsicElements;
};

export type MarkdownOptions = {
  children?: string;
  components?: Components;
};

export type StreamdownProps = Omit<NpmStreamdownProps, "shikiTheme" | "mermaid" | "controls" | "plugins" | "remend" | "linkSafety" | "BlockComponent" | "parseMarkdownIntoBlocksFn">;

// ============================================================================
// Context
// ============================================================================

export { StreamdownContext };
export type { StreamdownContextType };

export const useStreamdownContext = () => useContext(StreamdownContext);

// ============================================================================
// Parse Markdown Into Blocks
// ============================================================================

export const parseMarkdownIntoBlocks = npmParseMarkdownIntoBlocks;

// ============================================================================
// Default Components (simple, no shiki/mermaid)
// ============================================================================

const LANG_REGEX = /language-([^\s]+)/;

const defaultComponents: Components = {
  ol: ({ className, children, ...p }) => (
    <ol
      className={cn("list-inside list-decimal in-[li]:pl-6", className)}
      {...p}
    >
      {children}
    </ol>
  ),
  ul: ({ className, children, ...p }) => (
    <ul className={cn("list-inside list-disc in-[li]:pl-6", className)} {...p}>
      {children}
    </ul>
  ),
  li: ({ className, children, ...p }) => (
    <li className={cn("py-1 [&>p]:inline", className)} {...p}>
      {children}
    </li>
  ),
  hr: ({ className, ...p }) => (
    <hr className={cn("my-6 border-border", className)} {...p} />
  ),
  strong: ({ className, children, ...p }) => (
    <span className={cn("font-semibold", className)} {...p}>
      {children}
    </span>
  ),
  a: ({ className, children, href, ...p }) => (
    <a
      className={cn("font-medium text-primary underline", className)}
      href={href}
      rel="noreferrer"
      target="_blank"
      {...p}
    >
      {children}
    </a>
  ),
  h1: ({ className, children, ...p }) => (
    <h1 className={cn("mt-6 mb-2 font-bold text-lg", className)} {...p}>
      {children}
    </h1>
  ),
  h2: ({ className, children, ...p }) => (
    <h2 className={cn("mt-6 mb-2 font-semibold text-lg", className)} {...p}>
      {children}
    </h2>
  ),
  h3: ({ className, children, ...p }) => (
    <h3 className={cn("mt-6 mb-2 font-semibold text-lg", className)} {...p}>
      {children}
    </h3>
  ),
  h4: ({ className, children, ...p }) => (
    <h4 className={cn("mt-6 mb-2 font-semibold text-lg", className)} {...p}>
      {children}
    </h4>
  ),
  h5: ({ className, children, ...p }) => (
    <h5 className={cn("mt-6 mb-2 font-semibold text-base", className)} {...p}>
      {children}
    </h5>
  ),
  h6: ({ className, children, ...p }) => (
    <h6 className={cn("mt-6 mb-2 font-semibold text-sm", className)} {...p}>
      {children}
    </h6>
  ),
  blockquote: ({ className, children, ...p }) => (
    <blockquote
      className={cn(
        "my-4 border-muted-foreground/30 border-l-4 pl-4 text-muted-foreground italic",
        className,
      )}
      {...p}
    >
      {children}
    </blockquote>
  ),
  table: ({ className, children, ...p }) => (
    <div className="my-4 w-full overflow-auto">
      <table
        className={cn("w-full border-collapse rounded-lg border", className)}
        {...p}
      >
        {children}
      </table>
    </div>
  ),
  thead: ({ className, children, ...p }) => (
    <thead className={cn("bg-muted/80", className)} {...p}>
      {children}
    </thead>
  ),
  tbody: ({ className, children, ...p }) => (
    <tbody
      className={cn("divide-y divide-border bg-muted/40", className)}
      {...p}
    >
      {children}
    </tbody>
  ),
  tr: ({ className, children, ...p }) => (
    <tr className={cn("border-border border-b", className)} {...p}>
      {children}
    </tr>
  ),
  th: ({ className, children, ...p }) => (
    <th
      className={cn(
        "whitespace-nowrap px-4 py-2 text-left font-semibold text-sm",
        className,
      )}
      {...p}
    >
      {children}
    </th>
  ),
  td: ({ className, children, ...p }) => (
    <td className={cn("px-4 py-2 text-sm", className)} {...p}>
      {children}
    </td>
  ),
  pre: ({ children }) => <>{children}</>,
  code: ({ node, className, children, ...p }) => {
    const inline = node?.position?.start.line === node?.position?.end.line;
    if (inline) {
      return (
        <code
          className={cn(
            "rounded bg-muted px-1.5 py-0.5 font-mono text-sm",
            className,
          )}
          {...p}
        >
          {children}
        </code>
      );
    }
    const lang = className?.match(LANG_REGEX)?.[1] ?? "";
    return (
      <div className="group relative my-4 overflow-hidden rounded-xl border bg-muted/30">
        {lang && (
          <div className="border-b bg-muted/50 px-4 py-2 font-mono text-muted-foreground text-xs">
            {lang}
          </div>
        )}
        <pre className="overflow-x-auto p-4">
          <code className="font-mono text-sm" {...p}>
            {children}
          </code>
        </pre>
      </div>
    );
  },
};

// ============================================================================
// Streamdown Component (wrapper around npm package with our defaults)
// ============================================================================

export const Streamdown = memo(
  ({
    components,
    className,
    ...props
  }: StreamdownProps) => {
    const mergedComponents = { ...defaultComponents, ...components };

    return (
      <NpmStreamdown
        className={cn("space-y-4 *:first:mt-0 *:last:mb-0", className)}
        components={mergedComponents}
        {...props}
      />
    );
  },
  (prev, next) =>
    prev.children === next.children &&
    prev.isAnimating === next.isAnimating &&
    prev.mode === next.mode,
);
Streamdown.displayName = "Streamdown";

// ============================================================================
// Markdown Component (simple non-streaming renderer)
// For backwards compatibility - uses static mode
// ============================================================================

export const Markdown = ({
  children,
  components,
}: MarkdownOptions) => (
  <Streamdown mode="static" components={components}>
    {children}
  </Streamdown>
);
