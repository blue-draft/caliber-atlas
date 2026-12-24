import { createContext, useContext } from 'react'
import { langs, messages, type Lang, type Messages } from './messages'

const KEY = 'lang'

export const LangContext = createContext<Lang>('uk')

export function useLang(): { lang: Lang; t: Messages } {
  const lang = useContext(LangContext)
  return { lang, t: messages[lang] }
}

/** Збережений вибір, а без нього мова браузера: українська або англійська. */
export function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    if (langs.includes(saved as Lang)) return saved as Lang
  } catch {
    // Сховище може бути заборонене; тоді вибір діє до перезавантаження.
  }
  return navigator.languages.some((l) => l.startsWith('uk')) ? 'uk' : 'en'
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem(KEY, lang)
  } catch {
    // Див. вище.
  }
}
