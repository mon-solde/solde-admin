import * as React from 'react'

const MOBILE_BREAKPOINT = 768
const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

export function useIsMobile() {
  return React.useSyncExternalStore(
    (callback) => {
      const mql = window.matchMedia(MOBILE_QUERY)
      mql.addEventListener('change', callback)
      return () => mql.removeEventListener('change', callback)
    },
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false
  )
}

// A phone held sideways is wider than the breakpoint but still can't hover.
const TOUCH_QUERY = `${MOBILE_QUERY}, (hover: none)`

export function useIsTouchLayout() {
  return React.useSyncExternalStore(
    (callback) => {
      const mql = window.matchMedia(TOUCH_QUERY)
      mql.addEventListener('change', callback)
      return () => mql.removeEventListener('change', callback)
    },
    () => window.matchMedia(TOUCH_QUERY).matches,
    () => false
  )
}
