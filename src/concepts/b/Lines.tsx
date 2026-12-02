/**
 * 카피 배열을 원본의 줄바꿈대로 한 줄씩 보여 준다. 사이의 공백은 읽어 주기·복사할 때 낱말이 붙지 않게 한다.
 * @param lines 원본 한 줄이 한 항목인 카피 배열
 */
function Lines({ lines }: { lines: readonly string[] }) {
  return lines.map((line, index) => (
    <span key={line} className="block">
      {line}
      {index < lines.length - 1 && ' '}
    </span>
  ))
}

export default Lines
