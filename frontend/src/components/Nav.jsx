import { profile } from '../data/profile'
import ThemeToggle from './ui/ThemeToggle'
import { useLang } from '../i18n/LanguageContext'

const LINKS = {
  en: [
    ['#projects', 'Projects'],
    ['#experience', 'Experience'],
    ['#skills', 'Skills'],
    ['#about', 'About'],
    ['#contact', 'Contact'],
  ],
  es: [
    ['#projects', 'Proyectos'],
    ['#experience', 'Experiencia'],
    ['#skills', 'Habilidades'],
    ['#about', 'Sobre mí'],
    ['#contact', 'Contacto'],
  ],
}

export default function Nav() {
  const { lang, setLang } = useLang()

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded focus:bg-paper focus:px-3 focus:py-2"
      >
        {lang === 'en' ? 'Skip to content' : 'Saltar al contenido'}
      </a>
      <nav
        aria-label={lang === 'en' ? 'Primary' : 'Principal'}
        className="sticky top-0 z-40 border-b border-line/60 bg-paper/80 backdrop-blur"
      >
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <a href="#top" className="font-mono text-sm tracking-tight">
            <span className="text-signal">~/</span>
            {profile.domain.toLowerCase()}
          </a>
          <div className="flex items-center gap-5 text-sm">
            <ul className="hidden items-center gap-5 md:flex">
              {LINKS[lang].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="text-muted transition-colors hover:text-ink">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href={profile.cv[lang]}
              download
              className="rounded-full border border-line px-3 py-1 font-mono text-xs transition-colors hover:border-ink"
            >
              cv.pdf
            </a>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'es' : 'en')}
              aria-label={lang === 'en' ? 'Cambiar a español' : 'Switch to English'}
              className="font-mono text-xs text-muted transition-colors hover:text-ink"
            >
              <span className={lang === 'en' ? 'text-signal' : ''}>en</span>
              {' / '}
              <span className={lang === 'es' ? 'text-signal' : ''}>es</span>
            </button>
            <ThemeToggle />
          </div>
        </div>
      </nav>
    </>
  )
}