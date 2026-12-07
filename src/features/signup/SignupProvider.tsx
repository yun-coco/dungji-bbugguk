import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { toast } from 'sonner'
import { SignupContext } from './signupContext'
import { SignupFailedToast } from './SignupFailedToast'
import { buildDirectLink, LOAD_TIMEOUT_MS, loadTallyScript, type CtaSource } from './tally'

/** DESIGN_SPEC의 팝업 목표 폭 */
const POPUP_WIDTH = 440

/** 빌드할 때 정해진다. 없으면 신청을 받지 않는 운영 상태다. */
const FORM_ID = import.meta.env.VITE_TALLY_FORM_ID?.trim() ?? ''

/** 열기 실패 토스트는 하나만 둔다. 다시 실패하면 같은 토스트를 바꾼다. */
const FAILED_TOAST_ID = 'signup-open-failed'

/**
 * 신청 팝업을 열고 닫힘을 추적한다. 첫 클릭에 Tally 스크립트를 불러온다.
 * 폼 ID(VITE_TALLY_FORM_ID)가 없으면 스크립트도 직접 링크도 쓰지 않는다(안내는 SignupCta의 툴팁).
 * @param props.children 신청 버튼이 있는 화면
 */
export function SignupProvider({ children }: { children: ReactNode }) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const isBusyRef = useRef(false)

  const openForm = useCallback(async (ctaSource: CtaSource, trigger: HTMLElement) => {
    // 불러오는 중이거나 팝업이 떠 있으면 다시 열지 않는다. 키보드로는 뒤의 버튼을 누를 수 있다.
    if (isBusyRef.current || !FORM_ID) return

    const formId = FORM_ID
    isBusyRef.current = true
    const hiddenFields = { cta_source: ctaSource }
    /** 직접 링크로 신청을 이어 갈 수 있게 화면 위에 토스트를 띄운다. 실패 원인은 보이지 않는다. */
    const showFallback = () => {
      const directLink = buildDirectLink(formId, hiddenFields)
      toast.custom((id) => <SignupFailedToast toastId={id} directLink={directLink} />, {
        id: FAILED_TOAST_ID,
        duration: Infinity,
      })
    }
    let openTimeout: number | undefined
    try {
      const tally = await loadTallyScript()
      tally.openPopup(formId, {
        layout: 'modal',
        width: POPUP_WIDTH,
        overlay: true,
        hiddenFields,
        onOpen: () => {
          window.clearTimeout(openTimeout)
          // 다시 눌러 열렸을 때만 닫는다. 누를 때 닫으면 곧 다시 띄우는 같은 id 토스트를 Sonner가 지운다.
          toast.dismiss(FAILED_TOAST_ID)
          setIsFormOpen(true)
        },
        onClose: () => {
          window.clearTimeout(openTimeout)
          isBusyRef.current = false
          // Tally는 focus를 돌려주지 않는다. 숨었던 고정 버튼이 화면에 반영된 뒤에 누른 버튼으로 돌린다.
          flushSync(() => setIsFormOpen(false))
          trigger.focus({ preventScroll: true })
        },
      })
      // 스크립트는 왔지만 폼이 오지 않으면 Tally는 로딩 표시를 계속 둔다. 닫고 안내한다.
      openTimeout = window.setTimeout(() => {
        tally.closePopup(formId)
        showFallback()
      }, LOAD_TIMEOUT_MS)
    } catch {
      isBusyRef.current = false
      showFallback()
    }
  }, [])

  const state = useMemo(
    () => ({ isActive: FORM_ID !== '', isFormOpen, openForm }),
    [isFormOpen, openForm],
  )

  return <SignupContext.Provider value={state}>{children}</SignupContext.Provider>
}
