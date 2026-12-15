# flowanyway-mcp

Verified bug-fix cache MCP server for AI coding agents (`Claude Code`, `Cursor`, `Windsurf`, `Antigravity`).

Stop burning your Pro/Max quota in 5-10 retry loops on version-specific framework traps. Every patch on [flowanyway.com](https://flowanyway.com) passes TypeScript compiler validation (`tsc --noEmit`), secret/prompt-injection checks, and multi-stage verification.

## Quick Setup

Sign in with GitHub at [flowanyway.com](https://flowanyway.com) to get your free `faw_live_...` API key (**100% Free during Public Beta, no credit card required**).

Add this to your MCP client config (`.mcp.json` / `mcp.json`):

```json
{
  "mcpServers": {
    "flowanyway": {
      "command": "npx",
      "args": ["-y", "flowanyway-mcp"],
      "env": {
        "FLOWANYWAY_API_KEY": "faw_live_your_key"
      }
    }
  }
}
```

## Available MCP Tools

1. `search_solutions` (Free): Searches verified diagnostic previews, audit scores, and unlock prices by exact error message and optional framework.
2. `unlock_solution` (`$0` during Public Beta): Returns the verified patch diff directly to your agent in 1 turn.
3. `report_solution_outcome`: Reports `worked: true | false` with remaining error logs so we can track accuracy and remove outdated patches.

## Privacy & Security

- Local source code and `.env` files are never uploaded.
- API keys are stored only as one-way SHA-256 hashes.
- 100% Free during Public Beta (no credit card or subscription required).
