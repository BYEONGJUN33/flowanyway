"use client";

import { ArrowRight } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Card } from "@/components/ui/Card";
import { LocaleLink, useT } from "@/i18n/client";
import { mcpClients } from "@/lib/mcp-config";
import { ApiKeyField } from "./ApiKeyField";
import { McpConfigTabs } from "./McpConfigTabs";

function Step({
  number,
  title,
  body,
  children,
}: {
  number: string;
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <div className="p-4 sm:p-6">
      <p className="font-mono text-xs text-accent">{number}</p>
      <h3 className="mt-2 text-base font-medium">{title}</h3>
      <p className="mt-1 text-sm leading-6 text-ink-2">{body}</p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

/**
 * Interactive Connect Panel:
 * Generating a new API key immediately injects the real one-time key into the
 * MCP config JSON on the right so users can copy & paste in 1 click with zero typos.
 */
export function ConnectPanel({ maskedKey }: { maskedKey: string }) {
  const t = useT().dashboard;
  const [currentMasked, setCurrentMasked] = useState(maskedKey);
  const [freshKey, setFreshKey] = useState<string | null>(null);

  return (
    <Card className="grid overflow-hidden xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <div className="divide-y divide-line">
        <Step number="01" title={t.apiKey.title} body={t.apiKey.body}>
          <ApiKeyField
            maskedKey={currentMasked}
            freshKey={freshKey}
            onFreshKey={(raw, masked) => {
              setFreshKey(raw);
              setCurrentMasked(masked);
            }}
          />
        </Step>
        <Step number="02" title={t.mcp.title} body={t.mcp.body}>
          <LocaleLink
            href="/docs"
            className="inline-flex h-10 items-center gap-1.5 text-sm text-accent hover:underline"
          >
            {t.mcp.guide}
            <ArrowRight className="size-4" aria-hidden />
          </LocaleLink>
        </Step>
      </div>
      <McpConfigTabs
        clients={mcpClients}
        apiKey={freshKey ?? "faw_live_your_key"}
        showHeader={false}
        bare
        className="border-t border-line xl:border-t-0 xl:border-l"
      />
    </Card>
  );
}
