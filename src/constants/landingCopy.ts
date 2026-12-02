/**
 * 랜딩 페이지 카피. 원본은 docs/landing-page/DESIGN_SPEC.md이며 문구를 바꾸려면 원본을 먼저 승인받는다.
 * 배열의 각 항목은 원본의 줄바꿈 한 줄이다.
 * launchNotice는 제안값, mockupCards는 D08에서 승인한 시안용 문구다. 둘 다 D09에서 확정한다.
 */
export const heroCopy = {
  eyebrow: '대학생을 위한 주거 정보 서비스',
  title: ['기숙사, 쉐어하우스', '모집 소식 놓치지 마세요.'],
  description: [
    '매일 홈페이지를 확인하지 않아도,',
    '빈자리가 있는지 일일이 문의하지 않아도.',
    '새로운 모집 소식을 알려드릴게요.',
  ],
  cta: '무료 출시 알림 신청하기',
  launchNotice: '현재 서비스 출시를 준비하고 있습니다.',
  mockupCards: [
    { title: '기숙사 모집', body: '새로운 모집 공고가 올라왔어요.' },
    { title: '쉐어하우스 입주자 모집', body: '새로운 입주자 모집 소식이 있어요.' },
  ],
} as const

export const problemCopy = {
  title: ['집을 구할 때,', '이런 경험 있지 않나요?'],
  items: [
    {
      question: '기숙사 모집 공고 언제 올라오는거지?',
      answer: ['매일 홈페이지를 확인할 수도 없고,', '뒤늦게 발견한 모집 공고에 아쉬웠던 경험.'],
    },
    {
      question: '혹시 아직 빈방 있나요?',
      answer: [
        '마음에 드는 쉐어하우스를 찾았지만,',
        '빈자리가 있는지 하나하나 문의해야 하는 번거로움.',
      ],
    },
    {
      question: '우리 학교 주변에 또 어디가 있지?',
      answer: ['블로그, 카페, 지도까지.', '흩어진 주거 정보를 찾아 헤맸던 기억'],
    },
  ],
} as const
