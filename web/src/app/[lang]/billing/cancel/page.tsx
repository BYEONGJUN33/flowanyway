import { CircleSlash } from "lucide-react";
import type { Metadata } from "next";
import { NoticeCard } from "@/components/layout/NoticeCard";
import { ButtonLink } from "@/components/ui/Button";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t.meta.billingCancel, robots: { index: false } };
}

/** Where the payment provider sends the buyer who left checkout without paying. */
export default async function BillingCancelPage() {
  const t = (await getT()).billing.cancel;
  return (
    <NoticeCard
      icon={<CircleSlash className="size-5 text-ink-2" strokeWidth={1.5} aria-hidden />}
      title={t.title}
      actions={
        <>
          <ButtonLink href="/pricing" variant="primary" className="w-full sm:w-auto">
            {t.retry}
          </ButtonLink>
          <ButtonLink href="/dashboard" className="w-full sm:w-auto">
            {t.dashboard}
          </ButtonLink>
        </>
      }
    >
      <p>{t.body}</p>
    </NoticeCard>
  );
}
