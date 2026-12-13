import { cn } from '@/lib/utils'

/**
 * 바닥 그림자 위에 놓는 3D 장식 그림. 뜻이 없는 장식이라 대체 글자를 비운다.
 * @param props.src 그림 파일 주소
 * @param props.className 바깥 배치 class
 * @param props.imgClassName 그림 크기 class
 */
export function FloatingArt({
  src,
  className,
  imgClassName,
}: {
  src: string
  className?: string
  imgClassName?: string
}) {
  return (
    <div className={cn('relative w-fit', className)}>
      <span className="absolute inset-x-1 -bottom-3 h-5 rounded-[50%] bg-[radial-gradient(closest-side,rgb(70_40_17/0.18),transparent)]" />
      <img
        src={src}
        alt=""
        width={256}
        height={256}
        loading="lazy"
        className={cn('relative', imgClassName)}
      />
    </div>
  )
}
