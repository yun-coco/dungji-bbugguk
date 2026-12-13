import { Toaster as Sonner, type ToasterProps } from 'sonner'

/**
 * shadcn/ui Sonner를 이 사이트에 맞춘 것. 화면 위 가운데에 띄운다.
 * 테마 전환이 없어 next-themes 없이 light로 고정한다. 토스트 모양은 각 toast.custom에서 그린다.
 * @param props Toaster 속성
 */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="top-center"
      theme="light"
      offset={16}
      mobileOffset={16}
      containerAriaLabel="알림"
      {...props}
    />
  )
}

export { Toaster }
