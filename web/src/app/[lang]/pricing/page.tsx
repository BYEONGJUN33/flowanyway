import { LockOpen, RotateCcw, Search } from "lucide-react";
import type { Metadata } from "next";
import { Faq } from "@/components/landing/Faq";
import { PlanCards } from "@/components/landing/Pricing";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { dictionaries } from "@/i18n/dictionaries";
import { getLocale, getT } from "@/i18n/server";
import { getPlans } from "@/lib/data";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getT()]);
  const canonical =
    locale === "en" ? `${site.url}/pricing` : `${site.url}/${locale}/pricing`;

  return {
    title: t.meta.pricing,
    description: t.pricing.description.replace(/\n/g, " "),
    alternates: { canonical },
  };
}

/** One icon per entry of `pricing.billing`, in the same order. */
const billingIcons = [Search, LockOpen, RotateCcw];

export default async function PricingPage() {
  const locale = await getLocale();
  const t = dictionaries[locale].pricing;
  const plans = await getPlans(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: t.faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a.replace(/\n/g, " "),
          },
        })),
      },
      {
        "@type": "OfferCatalog",
        name: `${site.name} Credit Packs`,
        url: `${site.url}/pricing`,
        itemListElement: plans.map((plan) => ({
          "@type": "Offer",
          name: plan.name,
          description: `${plan.headline}. ${plan.note}`,
          price: plan.priceUsd.toFixed(2),
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
        })),
      },
    ],
  };

  return (
    <Container className="py-8 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PageHeader title={t.title} description={t.description} />

      <section aria-label={t.plansLabel} className="mt-6 sm:mt-10">
        <PlanCards plans={plans} heading="h2" />
      </section>

      <section aria-labelledby="billing-heading" className="mt-12 sm:mt-20">
        <h2
          id="billing-heading"
          className="text-xl font-semibold tracking-[-0.02em]"
        >
          {t.billingTitle}
        </h2>
        <ul className="mt-4 grid gap-3 sm:mt-6 sm:gap-4 md:grid-cols-3">
          {t.billing.map((item, index) => {
            const Icon = billingIcons[index];
            return (
              <li key={item.title}>
                <Card className="h-full p-4 sm:p-5">
                  {Icon ? (
                    <Icon
                      className="size-5 text-ink-2"
                      strokeWidth={1.5}
                      aria-hidden
                    />
                  ) : null}
                  <h3 className="mt-4 text-base font-medium">{item.title}</h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-pretty text-ink-2">
                    {item.body}
                  </p>
                </Card>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="faq-heading" className="mt-12 sm:mt-20">
        <h2
          id="faq-heading"
          className="text-xl font-semibold tracking-[-0.02em]"
        >
          {t.faqTitle}
        </h2>
        <div className="mt-6">
          <Faq items={t.faq} />
        </div>
      </section>
    </Container>
  );
}
