/**
 * 새 서비스(Recap, 바이럴 웹, GEO 외주)에 바로 붙여넣어 쓰는 범용 GEO 통합 템플릿
 * - 바꿔야 할 곳: 아래 SITE_GEO_CONFIG 객체 안의 글자들만 새 서비스에 맞게 교체하면 끝!
 */

export const SITE_GEO_CONFIG = {
  name: "서비스 이름 (예: ChatRecap)",
  url: "https://your-domain.com",
  tagline: "한 줄 핵심 소개 (AI가 인용하기 좋게 명확한 문장으로)",
  description: "누가, 어떤 상황에서 쓰면, 어떤 결과를 얻는지 2문장 요약",
  category: "WebApplication", // 게임/엔터테인먼트면 "EntertainmentApplication"
  publicPaths: ["/", "/ko", "/pricing", "/llms.txt"],
  privatePaths: ["/api/", "/auth/", "/dashboard", "/ko/dashboard", "/billing/"],
  features: [
    "핵심 기능 1",
    "핵심 기능 2",
    "핵심 기능 3",
  ],
  faqs: [
    {
      question: "사용자가 AI에게 가장 많이 물어볼 질문 1?",
      answer: "명확하고 짧은 답변 1",
    },
    {
      question: "무료인가요, 결제는 어떻게 하나요?",
      answer: "기본 무료이며 추가 리포트만 소액 단건 결제입니다.",
    },
  ],
};

/** 1. llms.txt 본문 생성기 (src/app/llms.txt/route.ts 에서 호출) */
export function buildGenericLlmsTxt(cfg = SITE_GEO_CONFIG): string {
  const lines = [
    `# ${cfg.name}`,
    "",
    `> ${cfg.tagline}`,
    "",
    cfg.description,
    "",
    "## Key Features",
    ...cfg.features.map((f) => `- ${f}`),
    "",
    "## Links",
    `- Home: ${cfg.url}`,
    "",
    "## FAQ",
    ...cfg.faqs.flatMap((item) => [`### ${item.question}`, item.answer, ""]),
  ];
  return lines.join("\n");
}

/** 2. 메인 페이지 상단 <script type="application/ld+json"> 용 명찰 생성기 */
export function buildGenericJsonLd(cfg = SITE_GEO_CONFIG) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: cfg.name,
        url: cfg.url,
        description: cfg.description,
      },
      {
        "@type": cfg.category,
        name: cfg.name,
        url: cfg.url,
        applicationCategory: cfg.category,
        operatingSystem: "Web",
        description: cfg.description,
        featureList: cfg.features,
      },
      {
        "@type": "FAQPage",
        mainEntity: cfg.faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };
}
