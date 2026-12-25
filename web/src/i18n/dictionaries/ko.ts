import type { Dictionary } from "./en";

/**
 * Korean UI copy. Product nouns: fix = 픽스, diff = 수정 코드,
 * unlock = 잠금 해제, top up = 충전.
 */
export const ko: Dictionary = {
  meta: {
    title: "FlowAnyway: AI 코딩 에이전트를 위한 검증된 픽스",
    description:
      "AI 코딩 에이전트용 검증 패치. 다중 AI 교차 검증과 TypeScript 컴파일러 검증을 거치며, 미해결 시 차감된 크레딧이 잔액으로 복구됩니다.",
    fixes: "검증된 픽스",
    pricing: "요금",
    docs: "소개 / MCP",
    dashboard: "대시보드",
    login: "로그인",
    billingSuccess: "결제 완료",
    billingCancel: "결제 취소",
    fixNotFound: "픽스를 찾을 수 없습니다",
  },

  common: {
    skipToContent: "본문으로 건너뛰기",
    archiveNotice:
      "출시 후 제품 가설 검증을 마치고 종료한 포트폴리오 아카이브 데모입니다.",
    archiveLinkLabel: "복기 노트 보기 ↗",
    signIn: "GitHub로 로그인",
    signOut: "로그아웃",
    home: (name) => `${name} 홈`,
    copy: "복사",
    copied: "클립보드에 복사했습니다",
    clearSearch: "검색어 지우기",
    language: "언어",
  },

  nav: {
    fixes: "픽스",
    pricing: "요금",
    docs: "소개 / MCP",
    dashboard: "대시보드",
    mainLabel: "주 메뉴",
    footerLabel: "하단 메뉴",
    mobileLabel: "모바일 메뉴",
    openMenu: "메뉴 열기",
    closeMenu: "메뉴 닫기",
  },

  sections: {
    label: "이 페이지 바로가기",
    overview: "개요",
  },

  footer: {
    tagline: "AI 코딩 에이전트용 검증 패치. 코딩 흐름이 끊기지 않게.",
    legalLabel: "약관 및 문의",
  },

  login: {
    title: "FlowAnyway 시작하기",
    points: [
      "GitHub 계정으로 바로 시작",
      "무료 잠금 해제 5회",
      "카드 등록 불필요",
    ],
    cta: "GitHub로 계속하기",
    legalBefore: "계속하면 ",
    legalBetween: " 및 ",
    legalAfter: "에 동의하게 됩니다.",
  },

  billing: {
    success: {
      title: "결제가 완료되었습니다",
      body: "크레딧이 잔액에 추가되었습니다. 에이전트가 바로 사용할 수 있습니다.",
      note: "새 잔액이 표시되기까지 잠시 걸릴 수 있습니다.",
      cta: "대시보드로 이동",
    },
    cancel: {
      title: "결제가 취소되었습니다",
      body: "결제된 금액은 없습니다. 준비되면 언제든 다시 선택하실 수 있습니다.",
      retry: "요금으로 돌아가기",
      dashboard: "대시보드로 이동",
    },
  },

  error: {
    title: "문제가 발생했습니다",
    body: "저희 쪽 문제입니다. 잠시 후 다시 시도해 주세요.",
    retry: "다시 시도",
    home: "홈으로",
    contact: "계속되면 알려 주세요:",
  },

  legal: {
    terms: "이용약관",
    privacy: "개인정보처리방침",
    refund: "환불 정책",
    pending: "이 페이지는 준비 중입니다.",
    contact: "그동안 궁금한 점은 여기로:",
  },

  hero: {
    eyebrow: (count) => `공개 베타 전면 무료 · 교차 검증 패치 ${count}개 (MCP 지원)`,
    title: {
      before: "알려진 에러, 10번 헤매지 말고 ",
      highlight: "1턴에 끝내세요.",
      after: "",
    },
    body: "에이전트가 한도를 태우기 전에, 교차 검증과 컴파일러 검증을 마친 정답 패치를 바로 가져옵니다.",
    cta: "무료로 시작",
    brandLine: "버그가 나도, 코딩 흐름은 그대로.",
    copyInstall: "설치 명령어 복사",
  },

  heroSearch: {
    label: "에러 메시지를 붙여넣어 검증된 픽스 찾기",
    placeholder: "에러 메시지를 붙여넣으세요",
    listLabel: "일치하는 픽스",
    summary: (count) => `검증된 픽스 ${count}개, 미리보기 무료`,
    showInList: "목록에서 보기",
    noMatch:
      "아직 이 에러에 맞는 검증된 픽스가 없습니다. 에러 메시지의 일부만 짧게 넣어보세요.",
    found: (count) => `픽스 ${count}개를 찾았습니다`,
    tryLabel: "예시",
  },

  story: {
    cardLabel: "예시: 같은 에러, 두 가지 결과",
    scenarioLabel: "예시 에러",
    example: "실전 사례",
    replay: "다시 재생",
    hit: "에러 발생",
    forkLabel: "같은 에러 · 두 가지 경로",
    without: {
      title: "FlowAnyway 없이",
      badge: "한도 소진",
      attempt: (n) => `시도 ${n}`,
      same: "환각 코드 반복",
      costLabel: "낭비된 토큰 가치",
    },
    with: {
      title: "FlowAnyway MCP 연결",
      find: "MCP 무료 검색",
      findDetail: (score, tsCompiled) =>
        `검증 ${score}/100${tsCompiled ? " · tsc ✓" : ""}`,
      apply: "적용하고 통과",
      costLabel: "잠금 해제 비용",
    },
    note: "금액은 추정치입니다",
    preview: "무료 미리보기 확인",
  },

  fixes: {
    title: "검증된 픽스, 미리보기는 무료",
    description:
      "에러 메시지로 검색하세요. 공개 베타 기간에는 검색과 잠금 해제가 모두 무료입니다.\nGitHub 로그인 후 내 코딩 에이전트에 바로 연결해 보세요.",
    betaFreeTag: "베타 무료",
    searchLabel: "에러 메시지로 픽스 검색",
    placeholder: "에러 메시지를 붙여넣으세요",
    filterLabel: "프레임워크로 필터",
    filterAll: "전체",
    count: (count) => `픽스 ${count}개`,
    emptyTitle: "아직 이 에러에 맞는 검증된 픽스가 없습니다",
    emptyBody:
      "에러 메시지의 일부만 짧게 넣거나 다른 프레임워크를 선택해 보세요.",
    clear: "필터 초기화",
    viewAll: (count) => `픽스 ${count}개 모두 보기`,
    saves: (amount) => `약 ${amount} 절약`,
    scoreTitle: "교차 검증 점수",
    scoreLabel: "검증 점수",
  },

  how: {
    title: "작동 방식",
    more: "설치 가이드",
    description:
      "MCP 서버를 한 번만 추가하면, 이후 과정은 에이전트가 알아서 처리합니다.",
    steps: [
      {
        title: "AI가 에러를 만나면 무료 미리보기를 검색",
        body: "에이전트가 MCP로 에러 메시지를 보내고, 일치하는 픽스와 검증 점수를 받습니다.\n검색은 무료입니다.",
      },
      {
        title: "검증된 수정 코드를 자동 잠금 해제 (베타 무료)",
        body: "맞는 픽스가 있으면 에이전트가 수정 코드를 잠금 해제해 바로 적용합니다.\n스택 트레이스를 읽는 대신 코딩을 계속하면 됩니다.",
      },
      {
        title: "결과 보고로 품질 자동 개선",
        body: "에러가 해결되면 반복 디버깅 시간과 한도를 아낍니다.\n성공·실패 결과를 보고해 주시면 낡은 패치를 걸러내고 정확도를 계속 높입니다.",
      },
    ],
    visual: {
      freePreview: "무료 미리보기",
      oneMatch: "1건 일치",
      verifiedDiff: "검증된 수정 코드",
      worked: "성공",
      saved: "$4 이상 절약",
      failed: "실패",
      refund: "크레딧 복구",
    },
  },

  pricing: {
    title: "요금",
    description:
      "공개 베타 기간에는 모든 기능이 100% 무료입니다.\n카드 등록 없이 GitHub 로그인만으로 API 키를 발급해 바로 써보세요.",
    betaBadge: "공개 베타 · 무료",
    betaBannerTitle: "공개 베타 기간 전면 무료 (잠금 해제 $0)",
    betaBannerBody:
      "실사용 데이터와 정확도를 검증하는 베타 기간 동안 유료 결제는 잠시 닫아두었습니다.\nGitHub로 로그인해 카드 등록 없이 코딩 에이전트를 바로 연결해 보세요.",
    comingSoon: "베타 종료 후 오픈",
    more: "요금 자세히 보기",
    plansLabel: "요금제",
    billingTitle: "과금 방식",
    billing: [
      {
        title: "검색과 미리보기는 무료",
        body: "에이전트가 에러 메시지로 검색하고 에러 내용, 원인, 검증 점수를 읽는 데는 비용이 들지 않습니다.",
      },
      {
        title: "잠금 해제할 때만 결제",
        body: "픽스마다 잠금 해제 전에 가격이 표시됩니다.\n크레딧은 위 요금제로 충전합니다.",
      },
      {
        title: "미해결 시 크레딧 복구",
        body: "잠금 해제한 픽스가 에러를 해결하지 못하면 공정 이용 검증 후 차감 크레딧이 잔액으로 복구됩니다.",
      },
    ],
    paidUnit: "1회 결제",
    included: ["검색과 미리보기 무료", "미해결 시 크레딧 복구"],
    faqTitle: "자주 묻는 질문",
    faq: [
      {
        q: "구독인가요?",
        a: "아닙니다. 요금제마다 1회 결제이며, 결제한 만큼 잔액에 크레딧이 추가됩니다.",
      },
      {
        q: "무료로 쓸 수 있는 것은 무엇인가요?",
        a: "에러 메시지로 검색하고 미리보기(에러 내용, 원인, 검증 점수)를 읽는 것은 무료입니다.\n적격 신규 계정은 카드 등록 없이 무료 잠금 해제 5회로 시작할 수 있습니다.",
      },
      {
        q: "픽스가 통하지 않으면 어떻게 되나요?",
        a: "잠금 해제한 픽스가 에러를 해결하지 못하면, 에이전트가 실패 로그를 전달한 뒤 차감 크레딧이 잔액으로 복구됩니다.",
      },
      {
        q: "API 키는 왜 필요한가요?",
        a: "코딩 에이전트는 이 웹사이트가 아니라 사용자의 컴퓨터에서 FlowAnyway를 호출합니다.\n키는 그 요청이 누구의 계정인지 알려 주어, 잠금 해제 비용이 본인 잔액에서 차감되게 합니다.",
      },
      {
        q: "어떤 코딩 에이전트에서 쓸 수 있나요?",
        a: "MCP를 지원하는 에이전트라면 사용할 수 있습니다.\n문서에 Claude Code, Cursor, Antigravity용 설정이 준비되어 있습니다.",
      },
    ],
    startFree: "무료로 시작",
    recommended: "추천",
    get: (plan) => `${plan} 구매`,
  },

  docs: {
    title: "소개 및 MCP 연결",
    lead: "세 단계로 FlowAnyway를 코딩 에이전트에 연결하세요.\n이후에는 알려진 에러를 에이전트가 알아서 처리합니다.",
    introTitle: "FlowAnyway란?",
    introBody:
      "AI 코딩 에이전트는 최신 프레임워크나 API 에러를 만나면 같은 추측을 반복하며 소중한 사용량 한도(토큰)를 빠르게 소모합니다.\nFlowAnyway를 MCP로 한 번 연결해 두면, 에이전트가 한도를 태우기 전에 교차 검증과 컴파일러 검증을 마친 정답 패치를 먼저 찾아 1턴 만에 문제를 해결합니다.",
    setupTitle: "설치",
    steps: [
      {
        title: "API 키 받기",
        body: "GitHub로 로그인한 뒤 대시보드에서 키를 복사하세요.\n공개 베타 기간에는 카드 등록 없이 모든 잠금 해제가 무료입니다.",
      },
      {
        title: "MCP 서버 추가",
        body: "서버는 아래 명령어로 실행됩니다.\n사용하는 클라이언트의 설정 파일에 설정을 붙여넣고 키를 바꿔 넣으세요.",
      },
      {
        title: "평소처럼 코딩",
        body: "따로 지시할 필요가 없습니다.\n에이전트가 에러를 만나면 디버깅에 토큰을 쓰기 전에 검증된 픽스부터 찾습니다.",
      },
    ],
    openDashboard: "대시보드 열기",
    agentTitle: "에이전트가 하는 일",
    agentLead:
      "MCP를 통해 세 가지가 일어납니다.\n공개 베타 기간에는 세 가지 모두 무료($0)입니다.",
    actions: [
      {
        name: "검색",
        cost: "무료",
        body: "에러 메시지를 보내고 일치하는 픽스를 받습니다.\n에러 내용, 진단 범위, 검증 점수가 포함됩니다.",
      },
      {
        name: "잠금 해제",
        cost: "베타 무료",
        body: "검증된 수정 코드를 받아 코드에 적용합니다.\n공개 베타 기간에는 비용이 차감되지 않습니다.",
      },
      {
        name: "크레딧 복구",
        cost: "자동 검증",
        body: "픽스가 에러를 해결하지 못하면 에이전트가 실패를 보고하고 차감된 크레딧이 잔액으로 복구됩니다.",
      },
    ],
    pricingLink: "요금 보기",
  },

  fix: {
    breadcrumbLabel: "현재 위치",
    verifiedScore: (score) => `검증 ${score}/100`,
    tsCompiled: "TS 컴파일 통과",
    errorMessage: "에러 메시지",
    copyError: "에러 메시지 복사",
    rootCause: "원인",
    diffTitle: "검증된 수정 코드 (MCP 전용 페이로드)",
    files: (count) => `파일 ${count}개`,
    locked: "에이전트 전용",
    lockedNote:
      "검증된 수정 코드는 MCP 또는 HTTP API를 통해 코딩 에이전트로만 직접 전달됩니다.",
    unlockTitle: "MCP로 에이전트에 바로 적용",
    priceLine: (price) => `${price} · 무료 체험 5회 포함`,
    betaFreeLine: "$0 · 공개 베타 기간 전면 무료 (카드 불필요)",
    includes: (score) => [
      `교차 검증 패치 (${score}/100점)`,
      "TypeScript 컴파일러 구문 검증 완료",
      "MCP를 통해 내 코딩 에이전트로 직접 전달",
    ],
    unlockCta: () => "무료로 시작",
    mcpOnlyNote:
      "수정 코드는 웹 화면에 노출되지 않으며,\n연결된 코딩 에이전트(MCP)가 직접 받아 안전하게 적용합니다.",
    refund: "에러가 해결되지 않으면 차감된 크레딧이 잔액으로 복구됩니다.",
    saves: (amount) => `토큰·한도 약 ${amount} 절약`,
    loading: "픽스 불러오는 중",
  },

  dashboard: {
    title: "대시보드",
    loading: "대시보드 불러오는 중",
    sections: { balance: "잔액", connect: "에이전트 연결" },
    connectCollapsedSummary: "MCP 연결 설정 및 API 키 관리 (클릭하여 열기)",
    trialSummaryTitle: (fixes, saved) =>
      `무료 시작 크레딧 사용 완료: 에러 ${fixes}건 1턴 해결, AI 사용량 약 ${saved} 절약`,
    trialSummaryBody: (duration) =>
      `디버깅 시간도 약 ${duration} 아꼈습니다. 아래에서 1회성 크레딧을 충전하고 더 많은 AI 사용량을 절약해 보세요.`,
    stats: {
      credits: "남은 크레딧",
      creditsDetail: (plan, unlocks) => `${plan} · 잠금 해제 ${unlocks}회 남음`,
      saved: "지금까지 절약",
      savedDetail: (duration) => `디버깅 시간 약 ${duration} 절약`,
      success: "픽스 성공률",
      successDetail: (count) => `최근 잠금 해제 ${count}건 기준`,
    },
    apiKey: {
      title: "API 키",
      body: "에이전트가 이 키로 MCP를 통해 픽스를 잠금 해제합니다.",
      copy: "API 키 복사",
      fresh: "API 키를 복사해 안전한 곳에 보관해 두세요. 이 키는 다시 확인할 수 없습니다.",
      generate: "새 키 발급",
    },
    mcp: {
      title: "MCP 설정",
      body: "새 키를 발급하면 오른쪽 설정에 자동으로 반영됩니다. 그대로 복사해 붙여넣으세요.",
      guide: "설치 가이드",
      clientLabel: "MCP 클라이언트",
      copy: (client) => `${client}용 MCP 설정 복사`,
      ruleLabel: "선택: 3줄 에이전트 규칙",
      copyRule: "3줄 에이전트 규칙 복사",
    },
    topUp: {
      title: "크레딧 충전",
      badge: "1회 결제 · 자동 구독 없음",
      popular: "인기",
      body: "패치로 해결되지 않은 경우 차감된 크레딧이 잔액으로 복구됩니다.",
      afterBalance: (current, next) => `충전 후 예상 잔액: ${current} -> ${next}`,
      cta: (price) => `${price} 크레딧 충전하기`,
      option: (price, plan, headline) => `${price} (${plan}, ${headline}) 선택`,
      checkout: "Polar 결제",
      betaBalanceValue: "무료 베타",
      betaBalanceDetail: "베타 기간 무제한 잠금 해제 · 카드 불필요",
      betaPausedTitle: "유료 결제 안내",
      betaPausedBadge: "베타 기간 준비 중 (전면 무료)",
      betaPausedBody:
        "공개 베타 기간에는 모든 검증 패치를 $0 무료로 이용할 수 있습니다.\n충전 결제는 베타 검증이 완료된 뒤 정식 오픈될 예정입니다.",
    },
  },

  usage: {
    title: "사용 내역",
    body: "충전, 잠금 해제, 환불 기록을 최신순으로 보여줍니다.",
    columns: { date: "날짜", item: "항목", amount: "금액", status: "상태" },
    kinds: { topup: "충전", unlock: "잠금 해제", refund: "환불" },
    statuses: { completed: "완료", fixed: "해결됨", refunded: "환불됨" },
    empty: "아직 내역이 없습니다",
  },

  notFound: {
    title: "페이지를 찾을 수 없습니다",
    body: "픽스의 이름이 바뀌었거나 삭제되었을 수 있습니다. 검증된 픽스에서 다시 검색해 보세요.",
    cta: "픽스 둘러보기",
  },
};
