"use client"; // Error boundaries must be Client Components

import { TriangleAlert } from "lucide-react";
import { useEffect } from "react";
import { NoticeCard } from "@/components/layout/NoticeCard";
import { Button, ButtonLink } from "@/components/ui/Button";
import { useT } from "@/i18n/client";
import { site } from "@/lib/site";

/**
 * Shown in place of a page that failed to render. The header and footer
 * stay, because they belong to the layout above this boundary.
 */
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const t = useT().error;

  useEffect(() => {
    // ERROR REPORTING SLOT: send `error` to the reporting service here.
    console.error(error);
  }, [error]);

  return (
    <NoticeCard
      icon={<TriangleAlert className="size-5 text-ink-2" strokeWidth={1.5} aria-hidden />}
      title={t.title}
      actions={
        <>
          <Button variant="primary" onClick={() => retry()} className="w-full sm:w-auto">
            {t.retry}
          </Button>
          <ButtonLink href="/" className="w-full sm:w-auto">
            {t.home}
          </ButtonLink>
        </>
      }
    >
      <p>{t.body}</p>
      <p className="text-ink-3">
        {t.contact}{" "}
        <a
          href={`mailto:${site.supportEmail}`}
          className="text-ink-2 underline underline-offset-2 hover:text-ink"
        >
          {site.supportEmail}
        </a>
      </p>
    </NoticeCard>
  );
}
