import { NextRequest, NextResponse } from "next/server";
import { isLocale, localizeHref } from "@/i18n/config";
import { billingReturn, isBetaFreeMode, signInHref } from "@/lib/site";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const PLAN_CONFIG: Record<
  string,
  { envVar: string; creditUsd: string }
> = {
  starter: { envVar: "POLAR_PRODUCT_ID_STARTER", creditUsd: "2.00" },
  builder: { envVar: "POLAR_PRODUCT_ID_BUILDER", creditUsd: "5.00" },
  pro: { envVar: "POLAR_PRODUCT_ID_PRO", creditUsd: "10.00" },
};

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const planId = (url.searchParams.get("plan") ?? "builder").toLowerCase();
  const rawLocale = url.searchParams.get("locale") ?? "en";
  const locale = isLocale(rawLocale) ? rawLocale : "en";

  const origin =
    req.headers.get("x-forwarded-host") && req.headers.get("x-forwarded-proto")
      ? `${req.headers.get("x-forwarded-proto")}://${req.headers.get("x-forwarded-host")}`
      : url.origin;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const loginUrl = localizeHref(locale, signInHref);
    return NextResponse.redirect(`${origin}${loginUrl}`);
  }

  // Billing paused during Public Beta Free Mode (Polar code kept intact below)
  if (isBetaFreeMode()) {
    const dashUrl = localizeHref(locale, "/dashboard");
    return NextResponse.redirect(`${origin}${dashUrl}?billing=beta_free`);
  }

  const plan = PLAN_CONFIG[planId] ?? PLAN_CONFIG.builder!;
  const polarToken = process.env.POLAR_ACCESS_TOKEN?.trim();
  const productId = process.env[plan.envVar]?.trim();

  // Graceful fallback before Polar product IDs are configured in .env
  if (!polarToken || !productId) {
    const dashUrl = localizeHref(locale, "/dashboard");
    return NextResponse.redirect(`${origin}${dashUrl}?billing=setup_pending`);
  }

  const polarApiBase =
    process.env.POLAR_SERVER === "sandbox"
      ? "https://sandbox-api.polar.sh"
      : "https://api.polar.sh";

  const successPath = localizeHref(locale, billingReturn.success);

  const checkoutRes = await fetch(`${polarApiBase}/v1/checkouts/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${polarToken}`,
    },
    body: JSON.stringify({
      products: [productId],
      success_url: `${origin}${successPath}`,
      customer_email: user.email,
      metadata: {
        user_id: user.id,
        plan_id: planId,
        credit_usd: plan.creditUsd,
      },
    }),
  });

  if (!checkoutRes.ok) {
    const cancelPath = localizeHref(locale, billingReturn.cancel);
    return NextResponse.redirect(`${origin}${cancelPath}`);
  }

  const checkoutJson = (await checkoutRes.json()) as { url?: string };
  if (!checkoutJson.url) {
    const cancelPath = localizeHref(locale, billingReturn.cancel);
    return NextResponse.redirect(`${origin}${cancelPath}`);
  }

  return NextResponse.redirect(checkoutJson.url);
}
