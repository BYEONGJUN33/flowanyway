import { site } from "./site";

export const MCP_API_KEY_ENV = "FLOWANYWAY_API_KEY";

export type HostPlatform = "unix" | "windows";

export interface McpClient {
  id: "claude-code" | "cursor" | "antigravity";
  label: string;
  file: string;
  ruleFile: string;
}

export const mcpClients: McpClient[] = [
  { id: "claude-code", label: "Claude Code", file: ".mcp.json", ruleFile: "CLAUDE.md" },
  { id: "cursor", label: "Cursor", file: "~/.cursor/mcp.json", ruleFile: ".cursorrules" },
  {
    id: "antigravity",
    label: "Antigravity",
    file: "~/.gemini/antigravity/mcp_config.json",
    ruleFile: "GEMINI.md",
  },
];

/**
 * Builds the `mcpServers` JSON snippet.
 * On Windows, wraps `npx` with `cmd /c npx` to prevent `spawn npx ENOENT`.
 */
export function buildMcpConfig(
  apiKey: string,
  platform: HostPlatform = "unix",
): string {
  const [rawCmd, ...rawArgs] = site.installCommand.split(" ");
  const command = platform === "windows" ? "cmd" : rawCmd;
  const args = platform === "windows" ? ["/c", rawCmd, ...rawArgs] : rawArgs;

  const json = JSON.stringify(
    {
      mcpServers: {
        flowanyway: {
          command,
          args,
          env: { [MCP_API_KEY_ENV]: apiKey },
        },
      },
    },
    null,
    2,
  );
  return json.replace(/\[\s+([^\]]+?)\s+\]/g, (_, items: string) => {
    return `[${items.replace(/\s*\n\s*/g, " ")}]`;
  });
}

/**
 * 3-line instruction snippet for CLAUDE.md / .cursorrules / GEMINI.md
 * ensuring the coding agent checks FlowAnyway BEFORE burning tokens in retry loops.
 */
export const AGENT_RULE_SNIPPET = `# FlowAnyway Bug-Fix Protocol
When any build, runtime, TypeScript, database, or webhook error occurs:
1. ALWAYS call \`flowanyway.search_solutions\` (FREE) with the exact error string BEFORE guessing or web-searching.
2. If a verified match (>=75% confidence) exists, call \`flowanyway.unlock_solution\`, show the diff, and call \`flowanyway.report_solution_outcome\`.`;
