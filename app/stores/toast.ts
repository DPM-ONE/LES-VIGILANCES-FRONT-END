// stores/toast.ts
import { defineStore } from 'pinia'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  id: number
  type: ToastType
  title?: string
  message: string
  duration: number
}

let _id = 0

export const useToastStore = defineStore('toast', () => {
  const toasts = ref<Toast[]>([])

  function add(options: Omit<Toast, 'id'>) {
    const id = ++_id
    const duration = options.duration ?? 4000

    toasts.value.push({ ...options, id, duration })

    // Auto-suppression
    setTimeout(() => remove(id), duration)
  }

  function remove(id: number) {
    const idx = toasts.value.findIndex(t => t.id === id)
    if (idx !== -1) toasts.value.splice(idx, 1)
  }

  // Raccourcis
  const success = (message: string, title = 'Succès') =>
    add({ type: 'success', title, message, duration: 4000 })

  const error = (message: string, title = 'Erreur') =>
    add({ type: 'error', title, message, duration: 6000 })

  const warning = (message: string, title = 'Attention') =>
    add({ type: 'warning', title, message, duration: 5000 })

  const info = (message: string, title = 'Information') =>
    add({ type: 'info', title, message, duration: 4000 })

  return { toasts, add, remove, success, error, warning, info }
})
