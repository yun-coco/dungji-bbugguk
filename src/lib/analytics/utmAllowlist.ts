/**
 * 허용하는 UTM 조합(TECH_SPEC "UTM 설정 및 운영 인계").
 * 코드 로직과 분리해 두고, 바꿀 때는 이 파일의 변경 이력(git)과 아래 적용 기록을 남긴다.
 *
 * - beta: 로컬·Preview용 가상 조합. TECH_SPEC의 채널 후보와 content 예시를 그대로 쓴다.
 * - production: 허용 목록 없이 전달된 UTM 값을 그대로 사용한다.
 *
 * 적용 기록
 * - 2026-12-10 D19: beta 가상 조합 추가, production은 STEP5 승인 전이라 비움
 * - 2026-12-13: 운영 채널 및 검색엔진 조합 추가(배포 전)
 */

/** 한 채널(source·medium·campaign)과 그 채널에서 쓰는 content 값들 */
export interface UtmChannel {
  source: string
  medium: string
  campaign: string
  contents: readonly string[]
}

const betaContents = ['khu_post_01', 'yonsei_post_01', 'ad_image_a', 'ad_image_b'] as const

/** 로컬·Preview용 가상 조합 */
export const betaUtmAllowlist: readonly UtmChannel[] = [
  { source: 'instagram', medium: 'paid_social', campaign: 'prelaunch', contents: betaContents },
  { source: 'instagram', medium: 'organic_social', campaign: 'prelaunch', contents: betaContents },
  { source: 'everytime', medium: 'community', campaign: 'prelaunch', contents: betaContents },
  {
    source: 'naver_blog',
    medium: 'organic_content',
    campaign: 'prelaunch',
    contents: betaContents,
  },
  { source: 'naver_cafe', medium: 'community', campaign: 'prelaunch', contents: betaContents },
  { source: 'kakao', medium: 'messenger', campaign: 'prelaunch', contents: betaContents },
]
