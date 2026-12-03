import { exampleCopy } from '@/constants/landingCopy'

const { shareHouses, depositLabel, rentLabel } = exampleCopy
const maxRent = Math.max(...shareHouses.map((house) => house.rent))

/** 쉐어하우스 3곳의 비용 비교 예시. 월세만 가로 막대로 보여 주고 합계는 내지 않는다. */
export function CostCompareMockup() {
  return (
    <ul className="flex flex-col gap-5 rounded-3xl border border-line p-4 text-left shadow-card md:p-5 lg:p-6">
      {shareHouses.map((house) => (
        <li key={house.name}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <strong className="text-base font-bold">{house.name}</strong>
            <span className="text-sm text-sub">
              {depositLabel} {house.deposit}만원
            </span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <span className="h-3 flex-1 overflow-hidden rounded-full bg-band" aria-hidden="true">
              <span
                className="block h-full rounded-full bg-sub"
                style={{ width: `${(house.rent / maxRent) * 100}%` }}
              />
            </span>
            <span className="shrink-0 text-sm font-bold tabular-nums">
              {rentLabel} {house.rent}만원
            </span>
          </div>
        </li>
      ))}
    </ul>
  )
}
