"use client";

/**
 * Re-exports from streamdown package with custom default components
 */

export {
  Streamdown,
  type StreamdownProps,
  type Components,
  type ExtraProps,
} from "streamdown";

// Re-export the code plugin
export { code as codePlugin } from "@streamdown/code";
