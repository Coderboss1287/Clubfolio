import { createContext, useContext } from 'react'

export type ToastTone = 'info' | 'error'

export interface ToastPayload {
  title: string
  description?: string
  tone?: ToastTone
}

export interface ToastContextValue {
  showToast: (payload: ToastPayload) => void
  dismissToast: (id: string) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return ctx
}
