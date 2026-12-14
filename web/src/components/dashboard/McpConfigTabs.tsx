"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { cardClass } from "@/components/ui/Card";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { CopyButton } from "@/components/ui/CopyButton";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/cn";
import {
  AGENT_RULE_SNIPPET,
  buildMcpConfig,
  type HostPlatform,
  type McpClient,
} from "@/lib/mcp-config";

/** Copyable MCP config with automatic API key injection, Windows `cmd /c` toggle, and 3-line Agent Rule. */
export function McpConfigTabs({
  clients,
  apiKey = "faw_live_your_key",
  showHeader = true,
  showAgentRule = true,
  bare = false,
  className,
}: {
  clients: McpClient[];
  apiKey?: string;
  showHeader?: boolean;
  showAgentRule?: boolean;
  bare?: boolean;
  className?: string;
}) {
  const t = useT().dashboard.mcp;
  const [activeId, setActiveId] = useState(clients[0].id);
  const [platform, setPlatform] = useState<HostPlatform>("unix");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const active = clients.find((client) => client.id === activeId) ?? clients[0];

  const config = buildMcpConfig(apiKey, platform);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = clients.findIndex((client) => client.id === activeId);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % clients.length;
    else if (event.key === "ArrowLeft")
      next = (index - 1 + clients.length) % clients.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = clients.length - 1;
    else return;
    event.preventDefault();
    setActiveId(clients[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <div
      className={cn(
        "min-w-0",
        !bare && cardClass,
        !bare && "overflow-hidden",
        className,
      )}
    >
      {showHeader ? (
        <div className="p-4 sm:p-5 sm:pb-4">
          <h2 className="text-base font-medium">{t.title}</h2>
          <p className="mt-1 text-sm leading-6 text-ink-2">{t.body}</p>
        </div>
      ) : null}

      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-2 border-b border-line px-3",
          showHeader && "border-t",
        )}
      >
        <div
          role="tablist"
          aria-label={t.clientLabel}
          onKeyDown={onKeyDown}
          className="flex gap-1 overflow-x-auto [scrollbar-width:none]"
        >
          {clients.map((client, index) => {
            const selected = client.id === active.id;
            return (
              <button
                key={client.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`mcp-tab-${client.id}`}
                aria-selected={selected}
                aria-controls="mcp-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(client.id)}
                className={cn(
                  "-mb-px h-11 shrink-0 border-b px-3 text-sm transition-colors duration-150 ease-out",
                  selected
                    ? "border-ink text-ink"
                    : "border-transparent text-ink-2 hover:text-ink",
                )}
              >
                {client.label}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Operating System"
          className="my-1.5 inline-flex rounded-md border border-line bg-canvas p-0.5 font-mono text-xs"
        >
          <button
            type="button"
            onClick={() => setPlatform("unix")}
            className={cn(
              "rounded px-2 py-1 transition-colors",
              platform === "unix"
                ? "bg-raised text-ink"
                : "text-ink-3 hover:text-ink-2",
            )}
          >
            macOS / Linux
          </button>
          <button
            type="button"
            onClick={() => setPlatform("windows")}
            className={cn(
              "rounded px-2 py-1 transition-colors",
              platform === "windows"
                ? "bg-raised text-ink"
                : "text-ink-3 hover:text-ink-2",
            )}
          >
            Windows
          </button>
        </div>
      </div>

      <div
        role="tabpanel"
        id="mcp-panel"
        aria-labelledby={`mcp-tab-${active.id}`}
      >
        <div className="flex h-11 items-center justify-between gap-3 border-b border-line-soft pr-1 pl-4 sm:pl-5">
          <code className="min-w-0 truncate font-mono text-xs text-ink-3">
            {active.file}
          </code>
          <CopyButton value={config} label={t.copy(active.label)} />
        </div>
        <CodeBlock code={config} className="p-4 sm:p-5" />

        {showAgentRule ? (
          <div className="border-t border-line">
            <div className="flex h-11 items-center justify-between gap-3 border-b border-line-soft pr-1 pl-4 sm:pl-5">
              <code className="min-w-0 truncate font-mono text-xs text-ink-3">
                {active.ruleFile} ({t.ruleLabel})
              </code>
              <CopyButton value={AGENT_RULE_SNIPPET} label={t.copyRule} />
            </div>
            <CodeBlock code={AGENT_RULE_SNIPPET} className="p-4 sm:p-5 text-xs" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
