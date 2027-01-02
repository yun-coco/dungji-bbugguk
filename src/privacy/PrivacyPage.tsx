import type { ReactNode } from 'react'
import { Footer } from '@/components/layout/Footer'
import { Container } from '@/components/layout/Section'
import { TopBar } from '@/components/layout/TopBar'
import { TextLink } from '@/components/ui/text-link'
import { footerCopy, serviceName } from '@/constants/landingCopy'

/*
 * 개인정보 처리방침(D22). 정책 원본: PRD 개인정보 보존, TECH_SPEC 개인정보, PRIVACY_REVIEW.
 */

const contactEmail = footerCopy.email

/**
 * 시행일. 정식 배포일로 하며(2026-12-10 사용자 결정) D27 배포 때 'YYYY년 M월 D일'로 적는다.
 * 비어 있으면 '정식 배포일'로 보여 준다.
 */
const effectiveDate: string | null = '2026년 12월 13일'

/**
 * 처리방침의 한 조항.
 * @param props.title 조항 제목
 * @param props.children 조항 내용
 */
function Article({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-8">
      <h2 className="text-xl font-extrabold tracking-[-0.02em] md:text-2xl">{title}</h2>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  )
}

/**
 * 받는 자 한 곳의 정보(위탁·국외 이전). 좁은 화면에서도 넘치지 않도록 표 대신 정의 목록을 쓴다.
 * @param props.name 받는 자 이름
 * @param props.rows 항목 이름과 내용 쌍
 */
function Recipient({ name, rows }: { name: string; rows: readonly [string, ReactNode][] }) {
  return (
    <div className="rounded-lg border border-line p-4 md:p-5">
      <h3 className="font-bold">{name}</h3>
      <dl className="mt-2 grid gap-x-4 gap-y-1 md:grid-cols-[9rem_1fr]">
        {rows.map(([term, detail]) => (
          <div key={term} className="contents">
            <dt className="text-sub">{term}</dt>
            <dd className="mb-2 wrap-anywhere md:mb-0">{detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** 신청서와 함께 국외로 옮겨지는 항목 */
const signupItems =
  '대학교, 대학교 이름(기타 선택 시), 현재 상황(학적), 연고 지역(선택 시), 전화번호, 인터뷰 참여 의향(선택 시), 동의 여부, 만 14세 이상 확인 여부, 유입 경로(UTM), 누른 신청 버튼 위치, 제출 식별값·제출 시각'

/** /privacy 페이지: 둥지뻐꾹 출시 알림 신청의 개인정보 처리방침 */
export function PrivacyPage() {
  return (
    <>
      <TopBar />
      <main>
        <Container className="max-w-[800px] py-12 md:py-16">
          <h1 className="text-[1.75rem] leading-[1.34] font-extrabold tracking-[-0.025em] md:text-[2.25rem]">
            개인정보 처리방침
          </h1>
          <p className="mt-4 text-sub">
            {serviceName}(이하 &quot;운영자&quot;)는 출시 알림 신청을 받으면서 처리하는 개인정보를
            「개인정보 보호법」에 따라 아래와 같이 안내합니다.
          </p>

          <div className="mt-10 space-y-10 leading-[1.75]">
            <Article title="1. 처리 목적">
              <ul className="list-disc space-y-1 pl-5">
                <li>전화번호: 서비스 출시 소식 안내, 같은 사람의 중복 신청 확인</li>
                <li>전화번호(인터뷰 참여를 원한 경우): 인터뷰 일정 안내와 기프티콘 발송</li>
                <li>대학교, 현재 상황, 유입 경로, 신청 버튼 위치: 학교별 수요와 홍보 효과 분석</li>
                <li>연고 지역(입력한 경우): 지역별 수요 분석</li>
                <li>방문·이용 기록: 랜딩 페이지 방문자 수와 신청 전환율 분석</li>
              </ul>
            </Article>

            <Article title="2. 처리하는 개인정보 항목">
              <p className="font-bold">출시 알림 신청 시 직접 입력하는 항목</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  필수: 대학교, 현재 상황(재학중·입학예정 등), 전화번호, 개인정보 수집·이용 동의
                  여부, 만 14세 이상 확인 여부
                </li>
                <li>기타 대학을 고른 경우: 대학교 이름</li>
                <li>
                  선택: 연고 지역(본인 또는 부모님의 주민등록 주소가 있는 곳), 인터뷰 참여 의향
                </li>
              </ul>
              <p className="font-bold">신청 시 자동으로 함께 저장되는 항목</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>처음 방문할 때의 유입 경로(UTM 값), 누른 신청 버튼 위치</li>
                <li>제출 식별값, 같은 브라우저에서 제출할 때 붙는 응답자 식별값, 제출 시각</li>
              </ul>
              <p className="font-bold">페이지를 방문할 때 자동으로 수집되는 항목</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>분석 도구의 무작위 식별값(쿠키), 방문·버튼 클릭·신청 창 열기 등 이용 기록</li>
                <li>브라우저·기기 종류, 접속 국가 등 대략적인 접속 정보, 허용된 유입 경로 값</li>
                <li>웹사이트 제공 과정의 접속 기록(IP 주소 등)</li>
              </ul>
            </Article>

            <Article title="3. 처리 및 보유 기간">
              <p>신청 기록마다 아래 중 가장 먼저 오는 때에 지체 없이 파기합니다.</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>신청한 날부터 6개월이 지난 때</li>
                <li>출시 안내를 보낸 날부터 30일이 지난 때</li>
                <li>서비스 출시를 그만두기로 한 때</li>
              </ul>
              <p>
                삭제를 요청하시면 위 기간과 관계없이 바로 파기합니다. 분석 도구의 이용 기록은 수집한
                날부터 14개월이 지나면 지웁니다.
              </p>
            </Article>

            <Article title="4. 파기 절차와 방법">
              <p>
                보유 기간이 끝난 신청 기록은 신청서 서비스(Tally)에서 지운 뒤 휴지통까지 비우고,
                신청 내용 사본(Google 스프레드시트)과 내려받은 사본에서도 지웁니다. 전자 파일은
                되살릴 수 없는 방법으로 지웁니다.
              </p>
            </Article>

            <Article title="5. 처리 위탁과 국외 이전">
              <p>
                운영자는 아래 회사에 개인정보 처리를 맡기며, 이 회사들은 국외에서 개인정보를
                보관·처리합니다. 개인정보는 신청서를 제출하거나 페이지를 방문할 때 인터넷을 통해
                암호화되어 전송됩니다.
              </p>
              <p>
                국외 이전 근거: 출시 알림을 신청받아 보내 드리기 위해 필요한 처리 위탁·보관으로서 이
                처리방침에 공개합니다(「개인정보 보호법」 제28조의8 제1항 제3호).
              </p>
              <div className="space-y-4">
                <Recipient
                  name="Tally BV (벨기에)"
                  rows={[
                    ['맡기는 일', '출시 알림 신청서 접수와 보관'],
                    [
                      '이전 국가',
                      '벨기에 등 유럽연합(Tally의 하위 처리자 Google Cloud 벨기에 서버)',
                    ],
                    ['이전 항목', signupItems],
                    ['보유 기간', '3번의 보유 기간과 같음'],
                    ['연락처', 'hello@tally.so'],
                  ]}
                />
                <Recipient
                  name="Google LLC (미국) - Google 스프레드시트"
                  rows={[
                    ['맡기는 일', '신청 내용 사본 보관과 정리'],
                    ['이전 국가', 'Google이 운영하는 데이터센터 소재 국가(미국 등)'],
                    ['이전 항목', signupItems],
                    ['보유 기간', '3번의 보유 기간과 같음'],
                    ['연락처', 'googlekrsupport@google.com'],
                  ]}
                />
                <Recipient
                  name="Google LLC (미국) - Google 애널리틱스"
                  rows={[
                    ['맡기는 일', '방문·이용 통계 분석'],
                    ['이전 국가', '미국 등'],
                    ['이전 항목', '2번의 페이지 방문 시 자동 수집 항목(접속 기록 제외)'],
                    ['보유 기간', '14개월(데이터 보존 기간 설정)'],
                    ['연락처', 'googlekrsupport@google.com'],
                  ]}
                />
                <Recipient
                  name="Amplitude, Inc. (미국)"
                  rows={[
                    ['맡기는 일', '방문·이용 통계 분석'],
                    ['이전 국가', '미국'],
                    ['이전 항목', '2번의 페이지 방문 시 자동 수집 항목(접속 기록 제외)'],
                    ['보유 기간', '수집한 날부터 14개월 안에 운영자가 삭제'],
                    ['연락처', 'privacy@amplitude.com'],
                  ]}
                />
                <Recipient
                  name="Cloudflare, Inc. (미국)"
                  rows={[
                    ['맡기는 일', '웹사이트 제공(호스팅)'],
                    ['이전 국가', '미국 등 Cloudflare 서버 소재 국가'],
                    ['이전 항목', '웹사이트 제공 과정의 접속 기록(IP 주소 등)'],
                    [
                      '보유 기간',
                      '운영자는 따로 보관하지 않으며, Cloudflare의 개인정보 처리방침에 따름',
                    ],
                  ]}
                />
              </div>
              <p>
                국외 이전을 원하지 않으시면 신청하지 않거나, 신청 뒤 삭제를 요청하실 수 있습니다.
                다만 신청서가 국외 서비스로 접수되므로, 국외 이전을 거부하시면 출시 알림을 신청할 수
                없습니다. 분석 도구로의 이전은 아래 6번의 방법으로 막을 수 있습니다.
              </p>
            </Article>

            <Article title="6. 쿠키 등 자동 수집 장치와 거부 방법">
              <p>
                방문 통계를 위해 Google 애널리틱스(<code>_ga</code>, <code>_ga_*</code> 쿠키)와
                Amplitude(<code>AMP_*</code> 쿠키와 브라우저 저장소)를 사용합니다. 처음 방문할 때의
                유입 경로(UTM 값)는 브라우저 저장소에 보관합니다.
              </p>
              <p>
                브라우저 설정에서 쿠키와 사이트 데이터를 차단하거나 지울 수 있습니다. 차단해도 출시
                알림 신청은 할 수 있습니다.
              </p>
            </Article>

            <Article title="7. 만 14세 미만 아동">
              <p>
                출시 알림은 대학생과 입학 예정자를 위한 것으로, 만 14세 미만 아동의 신청은 받지
                않습니다. 신청할 때 만 14세 이상인지 확인받으며, 만 14세 미만의 신청으로 확인되면
                바로 파기합니다.
              </p>
            </Article>

            <Article title="8. 정보주체의 권리와 행사 방법">
              <p>
                언제든지 자신의 개인정보 열람, 정정, 삭제, 처리 정지와 동의 철회를 요청하실 수
                있습니다. 신청할 때 입력한 전화번호를 적어{' '}
                <TextLink href={`mailto:${contactEmail}`} className="wrap-anywhere">
                  {contactEmail}
                </TextLink>
                로 보내 주시면 10일 안에 처리하고 결과를 알려 드립니다. 대리인을 통해서도 요청하실
                수 있습니다.
              </p>
            </Article>

            <Article title="9. 안전성 확보 조치">
              <ul className="list-disc space-y-1 pl-5">
                <li>신청 내용은 운영자 1명만 볼 수 있도록 접근 권한을 제한합니다.</li>
                <li>신청 내용은 공개된 곳(소스 코드 저장소 등)에 올리지 않습니다.</li>
                <li>모든 전송은 암호화된 연결(HTTPS)로 합니다.</li>
              </ul>
            </Article>

            <Article title="10. 개인정보 보호책임자와 문의처">
              <ul className="list-disc space-y-1 pl-5">
                <li>개인정보 보호책임자: 최윤정(운영자)</li>
                <li>
                  문의:{' '}
                  <TextLink href={`mailto:${contactEmail}`} className="wrap-anywhere">
                    {contactEmail}
                  </TextLink>
                </li>
              </ul>
            </Article>

            <Article title="11. 권익 침해 구제 방법">
              <p>개인정보 침해에 대한 상담이나 신고는 아래 기관에 하실 수 있습니다.</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>개인정보분쟁조정위원회: 1833-6972, www.kopico.go.kr</li>
                <li>개인정보침해신고센터: 118, privacy.kisa.or.kr</li>
                <li>대검찰청: 1301, www.spo.go.kr</li>
                <li>경찰청: 182, ecrm.police.go.kr</li>
              </ul>
            </Article>

            <Article title="12. 처리방침의 변경">
              <p>
                이 처리방침은 {effectiveDate ?? '정식 배포일'}부터 적용합니다. 내용이 바뀌면 이
                페이지에서 알려 드립니다.
              </p>
            </Article>
          </div>

          <p className="mt-12">
            <TextLink href="/">{serviceName} 처음 화면으로</TextLink>
          </p>
        </Container>
      </main>
      <Footer />
    </>
  )
}
