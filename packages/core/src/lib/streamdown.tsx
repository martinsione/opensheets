"use client";

/**
 * Re-exports from the streamdown npm package
 * @see https://streamdown.ai
 */

export {
  Streamdown,
  StreamdownContext,
  parseMarkdownIntoBlocks,
} from "streamdown";

export type {
  StreamdownProps,
  StreamdownContextType,
} from "streamdown";

// Re-export Components type for custom component overrides
// The npm package uses the same type structure
import type { ComponentType, JSX } from "react";
import type { Element } from "hast";

export type ExtraProps = { node?: Element | undefined };

export type Components = {
  [Key in keyof JSX.IntrinsicElements]?:
    | ComponentType<JSX.IntrinsicElements[Key] & ExtraProps>
    | keyof JSX.IntrinsicElements;
};
