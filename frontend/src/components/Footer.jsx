import { profile } from '../data/profile'
import { useLang } from '../i18n/LanguageContext'

const YEAR = new Date().getFullYear()

export default function Footer() {
  const { lang } = useLang()

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-6 py-6 font-mono text-xs text-muted">
        <p>© {YEAR} {profile.name}</p>
        <p>
          <span className="text-signal">●</span>{' '}
          {lang === 'es' ? 'hecho con react + tailwind' : 'built with react + tailwind'} · {profile[lang].location}
        </p>
      </div>
    </footer>
  )
}