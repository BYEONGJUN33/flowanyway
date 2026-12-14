import { Card } from "@/components/ui/Card";
import { CopyButton } from "@/components/ui/CopyButton";
import { getT } from "@/i18n/server";

/** The raw error message, exactly as the developer sees it. */
export async function ErrorBox({ message }: { message: string }) {
  const t = (await getT()).fix;
  return (
    <Card>
      <div className="flex h-11 items-center justify-between border-b border-line pr-1 pl-4">
        <h2 className="flex items-center gap-2 font-mono text-xs text-ink-2">
          <span aria-hidden className="size-1.5 rounded-full bg-danger" />
          {t.errorMessage}
        </h2>
        <CopyButton value={message} label={t.copyError} />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 break-words whitespace-pre-wrap text-ink">
        {message}
      </pre>
    </Card>
  );
}
