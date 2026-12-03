/**
 * 원본의 줄바꿈을 한 줄씩 보여 준다. 좁아서 넘치는 줄은 단어 단위로 고르게 나눈다.
 * @param props.lines 문구 줄 배열(src/constants/landingCopy.ts)
 */
export function Lines({ lines }: { lines: readonly string[] }) {
  return lines.map((line) => (
    <span key={line} className="block text-balance">
      {line}{' '}
    </span>
  ))
}
