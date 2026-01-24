"use client";

/**
 * Re-exports from the streamdown npm package.
 * This file maintains backward compatibility with existing imports.
 */

import type { Element } from "hast";
import type { ComponentType, JSX } from "react";

// These types are not exported from streamdown, so we define them here
// to maintain backward compatibility with existing code
export interface ExtraProps {
  node?: Element | undefined;
}

export type Components = {
  [Key in keyof JSX.IntrinsicElements]?:
    | ComponentType<JSX.IntrinsicElements[Key] & ExtraProps>
    | keyof JSX.IntrinsicElements;
};

export {
  Streamdown,
  StreamdownContext,
  parseMarkdownIntoBlocks,
  Block,
  defaultRehypePlugins,
  defaultRemarkPlugins,
} from "streamdown";

export type {
  StreamdownProps,
  StreamdownContextType,
  PluginConfig,
  CodeHighlighterPlugin,
  DiagramPlugin,
  MathPlugin,
  CjkPlugin,
  ControlsConfig,
  LinkSafetyConfig,
  LinkSafetyModalProps,
  MermaidOptions,
  MermaidErrorComponentProps,
  HighlightOptions,
} from "streamdown";
