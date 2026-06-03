import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "@mastra/core",
    "@mastra/libsql",
    "@mastra/duckdb",
    "@mastra/memory",
    "@mastra/observability",
    "@mastra/stagehand",
    "@libsql/client",
    "@duckdb/node-api",
  ],
};

export default nextConfig;
