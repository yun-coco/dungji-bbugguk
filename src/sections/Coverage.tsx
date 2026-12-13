import school from '@/assets/fluent/school.png'
import { Section, SectionTitle } from '@/components/layout/Section'
import { FloatingArt } from '@/components/ui/floating-art'
import { Lines } from '@/components/ui/lines'
import { coverageCopy, mainCampusNames } from '@/constants/landingCopy'

/**
 * 좁은 곳에서 '대학교'·'학교' 앞에서만 줄이 바뀌도록 이름을 둘로 나눈다.
 * @param name 학교 이름
 */
function splitSchoolName(name: string) {
  const [, head = name, tail = ''] = /^(.+?)(여자대학교|대학교|학교)$/.exec(name) ?? []
  return { head, tail }
}

/**
 * 글자 길이에 맞는 이름표를 가운데부터 줄바꿈해 늘어놓는다.
 * @param props.names 학교 이름 목록
 */
function SchoolTags({ names }: { names: readonly string[] }) {
  return (
    <ul className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {names.map((name) => {
        const { head, tail } = splitSchoolName(name)
        const campus = mainCampusNames[name]
        return (
          <li
            key={name}
            className="max-w-full rounded-2xl border border-line bg-page px-2 py-1.5 text-[0.8125rem] leading-snug font-semibold md:px-3 md:text-sm lg:text-base"
          >
            <span className="block">
              {head}
              <wbr />
              {tail}
            </span>
            {campus && (
              <span className="block text-xs font-normal text-sub lg:text-sm">
                ({campus.replace(/캠퍼스$/, '')}
                <wbr />
                캠퍼스)
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/** Coverage: 설명 아래에 학교 그림을 놓고, PRD의 서울 대학을 가나다순 이름표로 모두 늘어놓는다. */
export function Coverage() {
  return (
    <Section className="bg-band" containerClassName="text-center">
      <SectionTitle lines={coverageCopy.title} />
      <p className="mt-5 text-base leading-[1.7] text-sub lg:text-lg">
        <Lines lines={coverageCopy.description} underline="신청이 많은 지역" />
      </p>
      <FloatingArt src={school} className="mx-auto mt-8" imgClassName="size-28 md:size-36" />
      <SchoolTags names={coverageCopy.universities} />
    </Section>
  )
}
