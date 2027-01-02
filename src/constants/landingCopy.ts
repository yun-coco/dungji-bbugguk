/**
 * 랜딩 페이지 카피. 원본은 docs/landing-page/DESIGN_SPEC.md이며 문구를 바꾸려면 원본을 먼저 승인받는다.
 * 대학 목록의 원본은 docs/landing-page/PRD.md다.
 * 배열의 각 항목은 원본의 줄바꿈 한 줄이다.
 * mockupCards는 D09(2026-12-03)에서 확정했고, 지역학사 알림은 같은 날 사용자 요청으로 더했다.
 */
export const serviceName = '둥지뻐꾹'

export const heroCopy = {
  eyebrow: '대학생을 위한 주거 정보 서비스',
  title: ['기숙사, 지역학사, 쉐어하우스', '모집 소식 놓치지 마세요.'],
  description: [
    '매일 홈페이지를 확인하지 않아도,',
    '빈자리가 있는지 일일이 문의하지 않아도,',
    '새로운 모집 소식을 알 수 있어요!',
  ],
  releaseNotice: '12월 출시 예정',
  cta: '무료 출시 알림 신청하기',
  mockupCards: [
    { title: '뻐꾹기숙사 모집 공고 업로드', body: '둥지대학교 뻐꾹기숙사 모집 공고가 올라왔어요.' },
    { title: '전남 지역학사 마감 D-1', body: '마감이 하루 남았어요!' },
    { title: '둥지대학교 쉐어하우스 모집 소식', body: '새로운 모집 소식이 있어요.' },
  ],
} as const

/** 신청 버튼의 안내. inactive(툴팁)의 원본은 DESIGN_SPEC의 운영 상태다. */
export const signupCopy = {
  inactive: ['아직 신청을 받고 있지 않습니다.', '준비되면 이곳에서 신청할 수 있습니다.'],
  openFailed: '신청 창을 열지 못했어요',
  directLink: '새 창에서 신청하기',
  close: '닫기',
} as const

export const problemCopy = {
  title: ['학기 시작 전', '이런 경험 있지 않나요?'],
  items: [
    {
      question: '기숙사 모집 공고 언제 올라오는 거지?',
      answer: ['매일 홈페이지를 확인할 수도 없고,', '뒤늦게 발견한 모집 공고에 아쉬웠던 경험'],
    },
    {
      question: '혹시 아직 빈방 있나요?',
      answer: [
        '마음에 드는 쉐어하우스를 찾았지만,',
        '빈자리가 있는지 하나하나 문의해야 하는 번거로움',
      ],
    },
    {
      question: '우리 학교 주변에 또 어디가 있지?',
      answer: ['네이버 블로그, 카페, 지도까지.', '흩어진 주거 정보를 찾아 헤맸던 기억'],
    },
  ],
} as const

export const solutionCopy = {
  title: ['이제 직접 찾아다니지 말고,', '모집 소식을 받아보세요!'],
  before: {
    label: 'Before',
    items: [
      '기숙사 홈페이지 수시로 확인',
      '기숙사 떨어진 후 급하게 정보 탐색',
      '쉐어하우스마다 공실 문의',
      '새로운 소식이 있는지 다시 확인하길 반복',
    ],
  },
  after: {
    label: 'After',
    items: [['학교 및 연고 지역 등록'], ['학교 주변 모집 소식', '알림 받기']],
  },
  closing: ['찾아다니는 시간은 줄이고,', '좋은 입주 기회는 놓치지 않도록'],
} as const

export const featuresCopy = {
  title: ['알림은 기본,', '위치·비용 비교도 쉽게.'],
  nearby: {
    title: '우리 학교 주변 주거 선택지를 한눈에',
    body: ['기숙사부터 학사, 쉐어하우스까지.', '미처 몰랐던 주거 선택지도 발견할 수 있어요.'],
  },
  costs: {
    title: '주거비도 한눈에 비교',
    body: [
      '보증금, 월세, 관리비 등',
      '선택지별 비용을 비교하고',
      '내 예산에 맞는 곳을 찾아보세요.',
    ],
  },
} as const

/**
 * Features의 정적 목업에 쓰는 예시 문구.
 * 값(학교·금액)은 DESIGN_SPEC에서 정했다.
 */
export const exampleCopy = {
  school: { label: '학교', value: '경희대학교', badge: '필수' },
  places: { dorm: '기숙사', hall: '학사', shareHouse: '쉐어하우스' },
  depositLabel: '보증금',
  rentLabel: '월세',
  /** 금액 단위는 만원 */
  shareHouses: [
    { name: '쉐어하우스 A', deposit: 100, rent: 32 },
    { name: '쉐어하우스 B', deposit: 200, rent: 35 },
    { name: '쉐어하우스 C', deposit: 100, rent: 42 },
  ],
} as const

export const coverageCopy = {
  title: ['신청이 많은 대학부터 우선 출시해요'],
  description: ['신청이 많은 대학/지역부터 확대해 나갈게요.', '우리 학교가 없다면 알려주세요!'],
  universities: [
    '감리교신학대학교',
    '강서대학교',
    '건국대학교',
    '경희대학교',
    '고려대학교',
    '광운대학교',
    '국민대학교',
    '덕성여자대학교',
    '동국대학교',
    '동덕여자대학교',
    '삼육대학교',
    '상명대학교',
    '서강대학교',
    '서경대학교',
    '서울과학기술대학교',
    '서울교육대학교',
    '서울기독대학교',
    '서울대학교',
    '서울시립대학교',
    '서울여자대학교',
    '서울한영대학교',
    '성공회대학교',
    '성균관대학교',
    '성신여자대학교',
    '세종대학교',
    '숙명여자대학교',
    '숭실대학교',
    '연세대학교',
    '이화여자대학교',
    '장로회신학대학교',
    '중앙대학교',
    '총신대학교',
    '추계예술대학교',
    '한국성서대학교',
    '한국예술종합학교',
    '한국외국어대학교',
    '한국체육대학교',
    '한성대학교',
    '한양대학교',
    '홍익대학교',
  ],
} as const

/** 서울 안에 캠퍼스가 여러 곳인 대학의 본 캠퍼스. 원본은 DESIGN_SPEC이다. */
export const mainCampusNames: Partial<Record<string, string>> = {
  덕성여자대학교: '쌍문근화캠퍼스',
  동덕여자대학교: '월곡캠퍼스',
  서울대학교: '관악캠퍼스',
  서울여자대학교: '노원캠퍼스',
  성신여자대학교: '돈암수정캠퍼스',
  한국예술종합학교: '석관동캠퍼스',
  홍익대학교: '서울캠퍼스',
}

export const ctaCopy = {
  title: ['좋은 입주 기회,', '이제 놓치지 마세요!'],
  description: ['둥지뻐꾹이 12월에 출시되면 가장 먼저 알려드릴게요.'],
} as const

export const footerCopy = {
  tagline: `${heroCopy.eyebrow}, ${serviceName}`,
  email: 'gureumun_property@naver.com',
  privacy: '개인정보 처리방침 및 문의하기',
  copyright: '© 2026 둥지뻐꾹. All rights reserved.',
} as const
