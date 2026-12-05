import { exampleCopy } from '@/constants/landingCopy'

const { shareHouses, depositLabel, rentLabel } = exampleCopy

/** 쉐어하우스 3곳의 비용 비교 예시. 보증금과 월세를 표로 보여 주고 합계는 내지 않는다. */
export function CostCompareMockup() {
  return (
    <div className="@container rounded-3xl border border-line px-4 py-2 shadow-card md:px-5 lg:px-6">
      <table className="w-full @max-[13rem]:block text-left text-sm wrap-anywhere tabular-nums lg:text-base">
        {/* 글자를 크게 키워 세 열이 안 들어가면 한 곳씩 세로로 쌓고, 값 앞에 항목 이름을 붙인다. */}
        <thead className="@max-[13rem]:hidden">
          <tr className="text-sub">
            {/* 첫 열은 이름이라 머리글을 비운다. */}
            <td />
            <th scope="col" className="py-3 pl-2 text-right font-normal">
              {depositLabel}
            </th>
            {/* 월세 열 폭으로 이름–보증금과 보증금–월세 사이 빈칸을 같게 맞춘다. */}
            <th scope="col" className="w-[max(33cqw,50cqw-2.9em)] py-3 pl-2 text-right font-normal">
              {rentLabel}
            </th>
          </tr>
        </thead>
        <tbody className="@max-[13rem]:block">
          {shareHouses.map((house) => (
            <tr
              key={house.name}
              className="border-t border-line @max-[13rem]:block @max-[13rem]:py-3 @max-[13rem]:first:border-t-0"
            >
              <th scope="row" className="py-4 font-bold @max-[13rem]:block @max-[13rem]:py-0">
                {house.name}
              </th>
              <td className="py-4 pl-2 text-right @max-[13rem]:block @max-[13rem]:p-0 @max-[13rem]:text-left">
                <span className="hidden @max-[13rem]:inline">{depositLabel} </span>
                {house.deposit}만원
              </td>
              <td className="py-4 pl-2 text-right font-bold @max-[13rem]:block @max-[13rem]:p-0 @max-[13rem]:text-left">
                <span className="hidden @max-[13rem]:inline">{rentLabel} </span>
                {house.rent}만원
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
