import { CircleCheck } from "lucide-react";
import type { Metadata } from "next";
import { NoticeCard } from "@/components/layout/NoticeCard";
import { ButtonLink } from "@/components/ui/Button";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t.meta.billingSuccess, robots: { index: false } };
}

/** Where the payment provider sends the buyer after a completed payment. */
export default async function BillingSuccessPage() {
  const t = (await getT()).billing.success;
  return (
    <NoticeCard
      icon={<CircleCheck className="size-5 text-accent" strokeWidth={1.5} aria-hidden />}
      title={t.title}
      actions={
        <ButtonLink href="/dashboard" variant="primary" className="w-full sm:w-auto">
          {t.cta}
        </ButtonLink>
      }
    >
      <p>{t.body}</p>
      <p className="text-ink-3">{t.note}</p>
    </NoticeCard>
  );
}
