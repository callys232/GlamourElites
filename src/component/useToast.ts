import { createContext, useContext } from 'react'

export type ToastType = 'success' | 'error' | 'info'
export type Toast = { id: number; message: string; type: ToastType }
export type ToastCtx = { toast: (message: string, type?: ToastType) => void }

export const ToastContext = createContext<ToastCtx>({ toast: () => {} })

export const useToast = () => useContext(ToastContext)
