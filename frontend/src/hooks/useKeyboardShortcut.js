import { useEffect } from 'react'

export function useKeyboardShortcut(key, callback, options = {}) {
  const { metaOrCtrl = false, enabled = true } = options

  useEffect(() => {
    if (!enabled) return undefined

    function onKeyDown(event) {
      if (metaOrCtrl && !(event.metaKey || event.ctrlKey)) {
        return
      }
      if (event.key.toLowerCase() === key.toLowerCase()) {
        callback(event)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [key, callback, metaOrCtrl, enabled])
}
