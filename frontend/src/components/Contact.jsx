import { useEffect, useState } from 'react'
import Section from './ui/Section'
import { profile } from '../data/profile'
import { useLang } from '../i18n/LanguageContext'

const TEXT = {
  en: {
    title: "Let's build something.",
    body: "I'm currently looking for new opportunities. Whether you have a role in mind or just want to talk backend, cloud or AI, my inbox is open.",
    copy: 'copy', copied: 'copied ✓', sr: 'Email address copied',
  },
  es: {
    title: 'Construyamos algo.',
    body: 'Actualmente busco nuevas oportunidades. Si tienes un puesto en mente o solo quieres platicar de backend, nube o IA, escríbeme.',
    copy: 'copiar', copied: 'copiado ✓', sr: 'Correo copiado',
  },
}

export default function Contact() {
  const { lang } = useLang()
  const t = TEXT[lang]
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(id)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  const links = [
    ['GitHub', profile.github],
    ['LinkedIn', profile.linkedin],
    ['CV', profile.cv[lang], true],
  ]

  return (
    <Section id="contact" title={t.title}>
      <p className="max-w-prose text-lg text-muted">{t.body}</p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <a
          href={`mailto:${profile.email}`}
          className="rounded-full bg-ink px-5 py-2.5 font-mono text-sm text-paper transition-colors hover:bg-signal"
        >
          {profile.email}
        </a>
        <button
          type="button"
          onClick={copy}
          className="rounded-full border border-line px-4 py-2.5 font-mono text-xs transition-colors hover:border-ink"
        >
          {copied ? t.copied : t.copy}
        </button>
        <output className="sr-only">{copied ? t.sr : ''}</output>
      </div>
      <ul className="mt-10 flex flex-wrap gap-6 text-sm">
        {links.map(([label, href, download]) => (
          <li key={label}>
            <a href={href} download={download || undefined} className="underline decoration-line underline-offset-4 hover:decoration-signal">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </Section>
  )
}