import { useSyncExternalStore } from 'react'

/** Чи виконується медіазапит; компонент оновлюється, коли відповідь змінюється. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
  )
}

/** Телефон: та сама межа, що й у стилях. */
export const NARROW = '(max-width: 700px)'
