import Section from './ui/Section'
import Reveal from './ui/Reveal'
import { profile } from '../data/profile'
import { useLang } from '../i18n/LanguageContext'

export default function About() {
  const { lang } = useLang()
  const p = profile[lang]

  return (
    <Section id="about" title={lang === 'es' ? 'Un poco sobre mí' : 'A bit about me'}>
      <div className="grid gap-12 md:grid-cols-[1fr_16rem]">
        <Reveal className="max-w-prose space-y-5 text-lg leading-relaxed">
          {p.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </Reveal>

        <Reveal delay={120}>
          <div className="rounded-2xl border border-line p-5 font-mono text-sm">
            <p className="text-muted">
              <span aria-hidden="true" className="text-signal">$ </span>
              cat now.txt
            </p>
            <ul className="mt-4 space-y-2">
              {p.now.map((item) => (
                <li key={item} className="flex gap-2">
                  <span aria-hidden="true" className="text-signal">›</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}