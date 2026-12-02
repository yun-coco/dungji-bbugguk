import logo from '../shared/logo-3d.png'

/**
 * Hero의 3D 로고. 받침 없이 둥지 바로 아래에 옅은 바닥 그림자만 깔아 아래 알림 카드와 잇는다.
 * 그림의 투명 여백(아래 약 8%)은 아래쪽 음수 margin으로 일부 당긴다.
 * 장식이므로 보조 기술에서 숨긴다.
 */
export default function NestStage() {
  return (
    <div className="relative -mb-[5%]" aria-hidden="true">
      <span className="absolute inset-x-[17%] bottom-[4.5%] h-[9%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(70_40_17/0.3),transparent)]" />
      <img src={logo} alt="" width={640} height={640} className="relative block h-auto w-full" />
    </div>
  )
}
