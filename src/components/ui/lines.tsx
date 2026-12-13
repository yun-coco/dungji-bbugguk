/**
 * 원본의 줄바꿈을 한 줄씩 보여 준다. 좁아서 넘치는 줄은 단어 단위로 고르게 나눈다.
 * @param props.lines 문구 줄 배열(src/constants/landingCopy.ts)
 * @param props.underline 밑줄을 그을 문구. 처음 나오는 곳에만 긋는다.
 */
export function Lines({ lines, underline }: { lines: readonly string[]; underline?: string }) {
  return lines.map((line) => {
    const start = underline ? line.indexOf(underline) : -1
    return (
      <span key={line} className="block text-balance">
        {underline && start >= 0 ? (
          <>
            {line.slice(0, start)}
            <span className="underline decoration-1 underline-offset-4">{underline}</span>
            {line.slice(start + underline.length)}
          </>
        ) : (
          line
        )}{' '}
      </span>
    )
  })
}
