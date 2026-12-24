import { useLang } from '../i18n'
import { langs, type Lang } from '../messages'

const names: Record<Lang, string> = { uk: 'Українська', en: 'English' }

/** Прапорець малюємо самі: емодзі прапорів у Windows не показуються. */
function Flag({ lang }: { lang: Lang }) {
  return (
    <svg className="lang-flag" viewBox="0 0 60 40" aria-hidden="true">
      {lang === 'uk' ? (
        <>
          <path fill="#0057b8" d="M0 0h60v20H0z" />
          <path fill="#ffd700" d="M0 20h60v20H0z" />
        </>
      ) : (
        <>
          <path fill="#012169" d="M0 0h60v40H0z" />
          <path stroke="#fff" strokeWidth="8" d="m0 0 60 40M60 0 0 40" />
          <path stroke="#c8102e" strokeWidth="3" d="m0 0 60 40M60 0 0 40" />
          <path stroke="#fff" strokeWidth="13" d="M30 0v40M0 20h60" />
          <path stroke="#c8102e" strokeWidth="8" d="M30 0v40M0 20h60" />
        </>
      )}
    </svg>
  )
}

/** Вибір мови. Popover сам закривається від Esc і кліку повз. */
export function LangMenu({ onChange }: { onChange: (lang: Lang) => void }) {
  const { lang, t } = useLang()
  return (
    <>
      <button
        type="button"
        className="button lang-button"
        popoverTarget="lang-menu"
        aria-label={`${t.language}: ${names[lang]}`}
        title={t.language}
      >
        <Flag lang={lang} />
        <span aria-hidden="true">▾</span>
      </button>
      <div id="lang-menu" className="lang-menu" popover="auto">
        {langs.map((option) => (
          <button
            key={option}
            type="button"
            lang={option}
            aria-current={option === lang}
            popoverTarget="lang-menu"
            popoverTargetAction="hide"
            onClick={() => onChange(option)}
          >
            <Flag lang={option} /> {names[option]}
          </button>
        ))}
      </div>
    </>
  )
}
