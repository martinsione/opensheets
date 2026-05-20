import {
  type AnthropicProviderOptions,
  createAnthropic,
} from "@ai-sdk/anthropic";
import { createMCPClient } from "@ai-sdk/mcp";
import type { InferAgentUIMessage } from "ai";
import { ToolLoopAgent, wrapLanguageModel } from "ai";
import type * as z from "zod";
import { getSystemPrompt } from "./prompt";
import { callOptionsSchema, type messageMetadataSchema } from "./schema";
import { tools, writeTools } from "./tools";

const toolsWithApprovalRequiredConfigured = Object.fromEntries(
  Object.entries(tools).map(([name, toolDef]) => [
    name,
    writeTools.includes(name as (typeof writeTools)[number])
      ? { ...toolDef, needsApproval: true }
      : toolDef,
  ]),
) as typeof tools;

export const SpreadsheetAgent = new ToolLoopAgent({
  model: "", // Will be set in `prepareCall`
  tools: toolsWithApprovalRequiredConfigured,
  callOptionsSchema,
  prepareCall: async ({ options, ...initialOptions }) => {
    const anthropic = createAnthropic({ apiKey: options.anthropicApiKey });
    const wrappedModel = wrapLanguageModel({
      model: anthropic(options.model.replace("anthropic:", "")),
      middleware: [],
    });

    const mcpClients: Array<{ close(): Promise<void> }> = [];
    let mergedTools: Record<string, unknown> = {
      ...toolsWithApprovalRequiredConfigured,
    };

    if (options.mcpServers?.length) {
      const results = await Promise.all(
        options.mcpServers.map(async (server) => {
          const client = await createMCPClient({
            transport: { type: "sse", url: server.url },
          });
          mcpClients.push(client);
          return client.tools();
        }),
      );
      for (const serverTools of results) {
        mergedTools = { ...mergedTools, ...serverTools };
      }
    }

    return {
      ...initialOptions,
      model: wrappedModel,
      tools: mergedTools as typeof toolsWithApprovalRequiredConfigured,
      instructions: getSystemPrompt(options.sheets, options.environment),
      providerOptions: {
        anthropic: {
          cacheControl: { type: "ephemeral" },
          thinking: { type: "enabled", budgetTokens: 16000 },
        } satisfies AnthropicProviderOptions,
      },
      headers: {
        "anthropic-beta":
          "interleaved-thinking-2025-05-14,fine-grained-tool-streaming-2025-05-14",
        "anthropic-dangerous-direct-browser-access": "true", // Needed to run directly in the browser
      },
      onFinish: async () => {
        await Promise.all(mcpClients.map((c) => c.close()));
      },
    };
  },
});

export type SpreadsheetAgentUIMessage = InferAgentUIMessage<
  typeof SpreadsheetAgent,
  z.infer<typeof messageMetadataSchema>
>;
