import { createUIMessageStreamResponse } from "ai";
import { handleChatStream } from "@mastra/ai-sdk";
import { mastra } from "@/mastra";

// Mastra uses native modules (libsql/duckdb) and file-based storage,
// so this route must run on the Node.js runtime, not the edge.
export const runtime = "nodejs";
export const maxDuration = 60;

const THREAD_ID = "weather-thread";
const RESOURCE_ID = "weather-user";

export async function POST(req: Request) {
  const params = await req.json();

  const stream = await handleChatStream({
    mastra,
    agentId: "mastraAgent",
    version: "v6",
    params: {
      ...params,
      maxSteps: 100,
      memory: {
        ...params.memory,
        thread: THREAD_ID,
        resource: RESOURCE_ID,
      },
    },
  });

  return createUIMessageStreamResponse({ stream });
}
