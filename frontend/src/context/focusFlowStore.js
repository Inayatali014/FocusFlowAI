import { createContext, useContext } from 'react'

export const FocusFlowContext = createContext(null)

export function useFocusFlow() {
  const ctx = useContext(FocusFlowContext)
  if (!ctx) {
    throw new Error('useFocusFlow must be used inside FocusFlowProvider')
  }
  return ctx
}
