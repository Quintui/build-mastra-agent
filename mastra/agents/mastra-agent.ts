import { Agent } from "@mastra/core/agent";
import { ModelRouterEmbeddingModel } from "@mastra/core/llm";
import { LocalFilesystem, Workspace } from "@mastra/core/workspace";
import { LibSQLVector } from "@mastra/libsql";
import { Memory } from "@mastra/memory";
import { StagehandBrowser } from "@mastra/stagehand";

const browser = new StagehandBrowser({
  env: "BROWSERBASE",
  apiKey: process.env.BROWSERBASE_API_KEY,
  projectId: process.env.BROWSERBASE_PROJECT_ID,
  model: "openai/gpt-5.4",
  selfHeal: true,
});

const workspace = new Workspace({
  id: "mastra-agent-workspace",
  name: "Mastra Agent Workspace",
  filesystem: new LocalFilesystem({
    basePath: "./workspace",
  }),
});

export const mastraAgent = new Agent({
  id: "mastra-agent",
  name: "Mastra Agent",
  description: "A general-purpose agent that answers user questions.",
  instructions: `You are a helpful assistant. Answer questions clearly, accurately, and concisely.

You can browse the web with Stagehand browser tools when current web information, page interaction, or data extraction is needed.

When the user asks for research, investigate with browser tools as needed, then create a Markdown report in the workspace:
- Store reports under the workspace path reports/.
- Use a descriptive kebab-case filename ending in .md, for example reports/market-analysis-2026-06-02.md.
- Create the reports directory first if it does not exist.
- Write the final research result with the workspace write file tool.
- Include a title, short executive summary, key findings, cited sources with URLs, and any caveats.
- After writing the file, tell the user the report path and summarize the result briefly.`,
  model: "openai/gpt-5.4",
  browser,
  workspace,
  defaultOptions: {
    maxSteps: 100,
  },
  memory: new Memory({
    vector: new LibSQLVector({
      id: "mastra-agent-vector",
      url: "file:./mastra.db",
    }),
    embedder: new ModelRouterEmbeddingModel("openai/text-embedding-3-small"),
    options: {
      lastMessages: 20,
      semanticRecall: {
        topK: 3,
        messageRange: 2,
        scope: "resource",
      },
      workingMemory: {
        enabled: false,
        scope: "resource",
      },
    },
  }),
});
