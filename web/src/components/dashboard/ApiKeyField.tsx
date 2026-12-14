"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { useT } from "@/i18n/client";

export function ApiKeyField({
  maskedKey,
  freshKey,
  onFreshKey,
}: {
  maskedKey: string;
  freshKey: string | null;
  onFreshKey: (rawKey: string, newMasked: string) => void;
}) {
  const t = useT().dashboard.apiKey;
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const shown = freshKey ?? maskedKey;
  const canCopy = Boolean(freshKey) || maskedKey.startsWith("faw_live_");

  async function issueKey() {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/keys", { method: "POST" });
      const json = (await res.json()) as {
        rawKey?: string;
        maskedKey?: string;
        error?: string;
      };
      if (!res.ok || !json.rawKey) {
        throw new Error(json.error ?? "Failed to issue API key");
      }
      onFreshKey(json.rawKey, json.maskedKey ?? maskedKey);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to issue API key");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="flex h-11 items-center gap-2 rounded-lg border border-line bg-canvas pr-1 pl-3.5">
        <code className="min-w-0 flex-1 truncate font-mono text-[13px]">
          {shown}
        </code>
        {canCopy ? <CopyButton value={shown} label={t.copy} /> : null}
      </div>
      <p
        role="status"
        className={
          freshKey
            ? "mt-2 text-xs leading-5 text-accent"
            : errorMsg
              ? "mt-2 text-xs leading-5 text-danger"
              : "sr-only"
        }
      >
        {freshKey ? t.fresh : errorMsg ?? ""}
      </p>
      <Button onClick={issueKey} disabled={loading} className="mt-3">
        <RefreshCw
          className={`size-4 ${loading ? "animate-spin" : ""}`}
          aria-hidden
        />
        {t.generate}
      </Button>
    </>
  );
}
