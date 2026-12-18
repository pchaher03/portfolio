import { profile } from '../data/profile'
import { useLang } from '../i18n/LanguageContext'
import BootLog from './BootLog'

export default function Hero() {
  const { lang } = useLang()
  const p = profile[lang]

  return (
    <header id="top" className="mx-auto flex min-h-[90svh] max-w-5xl flex-col justify-center px-6">
      <p className="font-mono text-xs uppercase tracking-widest text-muted">
        <span className="mr-2 inline-block size-2 rounded-full bg-emerald-500" aria-hidden="true" />
        {p.openTo}
      </p>
      <h1 className="mt-6 font-display text-6xl leading-[0.95] md:text-8xl">{profile.name}</h1>
      <p className="mt-6 max-w-xl text-lg text-muted md:text-xl">{p.tagline}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href="#projects" className="rounded-full bg-ink px-5 py-2.5 text-sm text-paper hover:bg-signal">
          {lang === 'es' ? 'Ver mi trabajo' : 'See my work'}
        </a>
        <a href={profile.cv[lang]} download className="rounded-full border border-line px-5 py-2.5 text-sm hover:border-ink">
          {lang === 'es' ? 'Descargar CV' : 'Download CV'}
        </a>
      </div>
      <BootLog />
    </header>
  )
}