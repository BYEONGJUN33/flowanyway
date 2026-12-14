import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { getLocale, getT } from "@/i18n/server";
import { type LegalItem, site } from "@/lib/site";

type LegalDoc = LegalItem["key"];

interface LegalSection {
  heading: string;
  paragraphs: string[];
}

const LEGAL_CONTENT: Record<
  "en" | "ko",
  Record<LegalDoc, { updated: string; sections: LegalSection[] }>
> = {
  en: {
    terms: {
      updated: "Last updated: December 15, 2026",
      sections: [
        {
          heading: "1. Service & License",
          paragraphs: [
            `${site.name} (${site.url}) provides verified reference bug-fix patches via MCP and HTTP API. Unlocking a patch grants you a non-exclusive license to use it in your own personal or commercial software projects.`,
            "You may not resell, redistribute, republish, or systematically scrape unlocked payloads to build competing databases or datasets.",
          ],
        },
        {
          heading: "2. Code Disclaimer (\"AS-IS\")",
          paragraphs: [
            "ALL CODE PATCHES AND TECHNICAL PREVIEWS ARE PROVIDED \"AS IS\" WITHOUT WARRANTIES OF ANY KIND. You remain solely responsible for reviewing proposed changes, maintaining backups, and testing before deploying to production.",
          ],
        },
        {
          heading: "3. Limitation of Liability",
          paragraphs: [
            `TO THE MAXIMUM EXTENT PERMITTED BY LAW (AND EXCEPT FOR LIABILITY THAT CANNOT BE EXCLUDED UNDER MANDATORY APPLICABLE LAW, SUCH AS WILLFUL MISCONDUCT OR GROSS NEGLIGENCE), ${site.name.toUpperCase()} AND ITS OPERATOR SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR SERVICE-INTERRUPTION DAMAGES, LOSS OF DATA, OR LOSS OF PROFITS. TOTAL CUMULATIVE LIABILITY FOR ANY CLAIM SHALL NOT EXCEED THE AMOUNT YOU ACTUALLY PAID FOR THE SPECIFIC UNLOCK TRANSACTION GIVING RISE TO THE CLAIM (OR $2.00 USD IF NO SPECIFIC PAID UNLOCK APPLIES).`,
          ],
        },
        {
          heading: "4. Fair Use & Suspension",
          paragraphs: [
            "Accounts use GitHub OAuth. Starter credits are limited to one eligible account per developer. Automated multi-account creation, scraping, or abusive refund activity may result in account suspension.",
          ],
        },
        {
          heading: "5. Operator, Eligibility & Governing Law",
          paragraphs: [
            `${site.name} is operated as an independent developer service reachable at ${site.supportEmail}. You must be at least 18 years old (or the age of majority in your jurisdiction) to purchase credit packs.`,
            "These Terms are governed by the laws of the Republic of Korea, without prejudice to mandatory consumer protection rules in your country of residence.",
          ],
        },
      ],
    },
    privacy: {
      updated: "Last updated: December 15, 2026",
      sections: [
        {
          heading: "1. Zero Password & Card Storage",
          paragraphs: [
            `${site.name} never stores passwords or payment card details. Sign-in is handled by GitHub OAuth (via Supabase Auth), and payments and tax compliance are handled directly by Polar.sh as Merchant of Record.`,
          ],
        },
        {
          heading: "2. Minimal Data Processed & IP Handling",
          paragraphs: [
            "We store only your GitHub username, account identifier, email from OAuth, one-way SHA-256 hashes of API keys (never raw keys), redacted error search queries (for catalog quality analytics), and credit ledger records.",
            "Client IP addresses are used transiently in memory for rate limiting, and a one-way salted hash of your signup IP is stored solely to prevent multi-account free-trial abuse. Raw IP addresses are not stored in search logs. Common secret/token patterns are automatically scrubbed server-side before logging, but you must still avoid sending real secrets or .env credentials in search queries.",
          ],
        },
        {
          heading: "3. Retention & Third-Party Processors",
          paragraphs: [
            "Account profile data is retained while your account remains active and removed upon deletion request. Redacted search telemetry is retained for up to 90 days. Paid transaction records may be retained for up to 5 years where required by tax or accounting law.",
            "Core infrastructure is processed by third-party service providers: Vercel Inc. (web hosting and API runtime), Supabase Inc. (authentication and PostgreSQL database), Polar Software Inc. (Merchant of Record payments and tax compliance), and Cloudflare Inc. (DNS and support email routing).",
          ],
        },
        {
          heading: "4. Deletion & Contact",
          paragraphs: [
            `You may revoke API keys anytime in your dashboard or request account deletion by emailing ${site.supportEmail}.`,
          ],
        },
      ],
    },
    refund: {
      updated: "Last updated: December 14, 2026",
      sections: [
        {
          heading: "1. Per-Unlock Credit Restoration",
          paragraphs: [
            "If an unlocked patch fails to resolve the matched error, reporting the failed outcome through your agent restores the deducted platform credit back to your FlowAnyway balance (not as a cash payout), subject to automated verification and fair-use checks.",
            "FlowAnyway reserves the right to limit or deny automatic credit restoration when abnormal, scripted, or abusive usage patterns are detected.",
          ],
        },
        {
          heading: "2. Unused Credit Pack Refunds",
          paragraphs: [
            `One-time prepaid credit packs are processed by Polar.sh. Strictly unused credit packs (zero unlocks consumed from the pack) may be requested for refund within 7 days of purchase by emailing ${site.supportEmail}, or where strictly mandated by applicable consumer law. Partially used credit packs and complimentary starter credits are non-refundable and carry no cash value.`,
          ],
        },
      ],
    },
  },
  ko: {
    terms: {
      updated: "최종 업데이트: 2026년 12월 15일",
      sections: [
        {
          heading: "1. 서비스 및 이용 라이선스",
          paragraphs: [
            `${site.name} (${site.url})는 MCP 및 HTTP API를 통해 검증된 참고용 수정 코드 패치를 제공합니다. 잠금 해제한 패치는 본인의 개인 또는 상업용 프로젝트에 적용할 수 있습니다.`,
            "잠금 해제한 코드를 제3자에게 재판매·재배포·공개 게시하거나, 타 데이터베이스 구축 등을 목적으로 대량 수집(스크래핑)하는 행위는 금지됩니다.",
          ],
        },
        {
          heading: "2. 코드 면책 조항 (\"AS-IS\")",
          paragraphs: [
            "제공되는 모든 코드 패치와 미리보기는 어떠한 보증 없이 '있는 그대로(AS-IS)' 제공됩니다. 코드 적용 전 변경 내역 검토, 백업 및 테스트 책임은 사용자에게 있습니다.",
          ],
        },
        {
          heading: "3. 책임의 제한",
          paragraphs: [
            `관련 법령이 허용하는 최대 범위 내에서 ${site.name} 및 운영자는 간접·부수적·결과적 손해, 데이터 손실, 영업 손실 또는 서비스 중단에 대해 책임을 지지 않으며, 총 배상 책임 한도는 해당 청구의 직접 원인이 된 단일 잠금 해제 거래에서 사용자가 실제 유료 결제한 금액(특정 유료 잠금 해제 거래가 없는 경우 미화 $2.00 상당액)을 초과하지 않습니다. 단, 관련 강행 법령상 면책이 허용되지 않는 고의 또는 중과실로 인한 손해는 제외합니다.`,
          ],
        },
        {
          heading: "4. 공정 이용 및 계정 제한",
          paragraphs: [
            "시작 크레딧은 적격 GitHub 계정 1개당 1회 제공됩니다. 다계정 생성, 무단 스크래핑, 비정상적인 반복 환불 요청 등 악용 행위 시 서비스 이용이 제한될 수 있습니다.",
          ],
        },
        {
          heading: "5. 운영자, 이용 연령 및 준거법",
          paragraphs: [
            `${site.name}는 독립 개발자 서비스로 운영되며, 운영 문의는 ${site.supportEmail}로 접수합니다. 유료 크레딧 구매는 만 18세 이상(또는 거주 국가의 성년 기준) 이용자만 가능합니다.`,
            "본 약관은 대한민국 법령을 준거법으로 하며, 이용자 거주 국가의 강행 소비자 보호 규정을 침해하지 않습니다.",
          ],
        },
      ],
    },
    privacy: {
      updated: "최종 업데이트: 2026년 12월 15일",
      sections: [
        {
          heading: "1. 비밀번호 및 카드 정보 미보관",
          paragraphs: [
            `${site.name}는 비밀번호나 신용카드 정보를 서버에 저장하지 않습니다. 인증은 GitHub OAuth(Supabase Auth), 결제 및 세금 처리는 Polar.sh가 직접 담당합니다.`,
          ],
        },
        {
          heading: "2. 최소 수집 정보 및 IP 처리",
          paragraphs: [
            "GitHub 사용자명·이메일·계정 식별자, 단방향 SHA-256 해시 처리된 API 키(원문 미보관), 비밀키 패턴이 자동 마스킹된 에러 검색어(품질 개선용) 및 크레딧 사용 기록만 처리합니다.",
            "IP 주소는 요청 속도 제한(Rate Limit)을 위해 메모리에서만 일시 처리되며, 가입 시 다계정 무료 크레딧 악용 방지 목적으로 단방향 해시값만 보관합니다(검색 로그에 원본 IP 미보관). 검색어에 개인 비밀키(.env)를 포함하지 마세요.",
          ],
        },
        {
          heading: "3. 보관 기간 및 처리 위탁사",
          paragraphs: [
            "계정 정보는 회원 탈퇴 요청 시 지체 없이 파기하며, 마스킹된 검색 로그는 최대 90일간 보관 후 삭제합니다. 유료 결제·환불 기록은 관계 법령(전자상거래법·세법 등)에 따라 최대 5년간 보관될 수 있습니다.",
            "서비스 운영을 위해 다음 외부 인프라에 처리를 위탁합니다: Vercel Inc.(웹 호스팅 및 API 실행), Supabase Inc.(인증 및 데이터베이스), Polar Software Inc.(결제·세금 대행 MoR), Cloudflare Inc.(DNS 및 고객지원 메일 라우팅).",
          ],
        },
        {
          heading: "4. 삭제 요청 및 문의",
          paragraphs: [
            `대시보드에서 API 키를 즉시 폐기할 수 있으며, 계정 삭제는 ${site.supportEmail}로 요청하실 수 있습니다.`,
          ],
        },
      ],
    },
    refund: {
      updated: "최종 업데이트: 2026년 12월 14일",
      sections: [
        {
          heading: "1. 패치 미해결 시 크레딧 복구",
          paragraphs: [
            "잠금 해제한 패치가 해당 에러를 해결하지 못한 경우, 에이전트의 실패 보고 및 공정 이용 검증을 거쳐 차감된 플랫폼 크레딧이 계정 잔액으로 복구됩니다(현금 지급 아님).",
            "비정상적이거나 자동화된 악용 패턴이 감지될 경우 크레딧 복구가 제한되거나 거부될 수 있습니다.",
          ],
        },
        {
          heading: "2. 미사용 충전 팩 결제 환불",
          paragraphs: [
            `Polar.sh를 통해 결제한 1회성 크레딧 팩 중 단 1회도 사용하지 않은 완전 미사용 상태의 충전 팩에 한하여, 구매일로부터 7일 이내(또는 강행 법령이 정한 최소 기간)에 ${site.supportEmail}로 결제 취소를 요청하실 수 있습니다. 1회 이상 사용된 충전 팩 및 무상 제공된 시작 크레딧은 현금 환불 대상이 아닙니다.`,
          ],
        },
      ],
    },
  },
};

export async function legalMetadata(doc: LegalDoc): Promise<Metadata> {
  const t = await getT();
  return { title: t.legal[doc] };
}

export async function LegalPage({ doc }: { doc: LegalDoc }) {
  const locale = await getLocale();
  const t = (await getT()).legal;
  const content = LEGAL_CONTENT[locale][doc];

  return (
    <Container className="py-10 sm:py-16">
      <PageHeader title={t[doc]} description={content.updated} />
      <Card className="mt-6 max-w-3xl divide-y divide-line p-5 sm:mt-10 sm:p-8">
        {content.sections.map((section) => (
          <section
            key={section.heading}
            className="py-5 first:pt-0 last:pb-0"
          >
            <h2 className="text-base font-semibold tracking-[-0.01em] text-ink">
              {section.heading}
            </h2>
            <div className="mt-2.5 space-y-2.5 text-sm leading-6 text-ink-2">
              {section.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>
        ))}
        <div className="pt-5 text-xs leading-5 text-ink-3">
          {t.contact}{" "}
          <a
            href={`mailto:${site.supportEmail}`}
            className="font-mono text-ink underline underline-offset-2"
          >
            {site.supportEmail}
          </a>
        </div>
      </Card>
    </Container>
  );
}
