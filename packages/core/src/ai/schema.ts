import * as z from "zod";
import { Sheet } from "../spreadsheet-service";

export const models = [
  {
    name: "Claude Opus 4.5",
    value: "anthropic:claude-opus-4-5",
  },
  {
    name: "Claude Sonnet 4.5",
    value: "anthropic:claude-sonnet-4-5",
  },
] as const;

const modelSchema = z.enum(models.map((m) => m.value));

const mcpServerSchema = z.object({
  url: z.string().url(),
});

export const callOptionsSchema = z.object({
  anthropicApiKey: z.string(),
  model: modelSchema.default("anthropic:claude-opus-4-5"),
  sheets: z.array(Sheet),
  environment: z.enum(["excel", "google-sheets", "web"]),
  mcpServers: z.array(mcpServerSchema).optional(),
});

export const messageMetadataSchema = z.object({
  model: modelSchema.optional(),
  inputTokens: z.number().optional(),
  outputTokens: z.number().optional(),
  totalTokens: z.number().optional(),
  inputTokenDetails: z
    .object({ cacheReadTokens: z.number().optional() })
    .optional(),
  outputTokenDetails: z
    .object({ reasoningTokens: z.number().optional() })
    .optional(),
});
