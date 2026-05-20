import {
  createAgentUIStream as createAgentUIStreamBase,
  createUIMessageStreamResponse,
  smoothStream,
} from "ai";
import type * as z from "zod";
import { SpreadsheetAgent, type SpreadsheetAgentUIMessage } from "./agent";
import type { callOptionsSchema, messageMetadataSchema } from "./schema";

export function createAgentUIStream({
  body,
}: {
  body: {
    messages: SpreadsheetAgentUIMessage[];
    options: z.infer<typeof callOptionsSchema>;
  };
}) {
  return createAgentUIStreamBase({
    agent: SpreadsheetAgent,
    options: body.options,
    sendSources: true,
    uiMessages: body.messages,
    experimental_transform: [smoothStream()],
    messageMetadata: ({ part }) => {
      if (part.type === "finish") {
        const { totalUsage } = part;
        return {
          model: body.options.model,
          inputTokens: totalUsage.inputTokens,
          outputTokens: totalUsage.outputTokens,
          totalTokens: totalUsage.totalTokens,
          inputTokenDetails: totalUsage.inputTokenDetails,
          outputTokenDetails: totalUsage.outputTokenDetails,
        };
      }
    },
  });
}

export async function chatRoute(req: Request) {
  const body = (await req.json()) as {
    messages: SpreadsheetAgentUIMessage[];
    options: z.infer<typeof callOptionsSchema>;
  };

  if (!body.options.anthropicApiKey) {
    return new Response("API key is required", { status: 400 });
  }

  const stream = await createAgentUIStream({ body });
  return createUIMessageStreamResponse({ stream });
}
