import { useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'

/** 기기의 "움직임 줄이기" 설정이 켜져 있는지 알려 준다. */
export function useReducedMotion() {
  const [isReduced, setIsReduced] = useState(false)

  useEffect(() => {
    let isActive = true
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (isActive) setIsReduced(value)
    })
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setIsReduced)

    return () => {
      isActive = false
      subscription.remove()
    }
  }, [])

  return isReduced
}
