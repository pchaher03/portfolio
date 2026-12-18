import Section from './ui/Section'
import Reveal from './ui/Reveal'
import Tag from './ui/Tag'
import { skills, skillsEs, groupNames, alsoComfortable, certifications } from '../data/skills'
import { useLang } from '../i18n/LanguageContext'

const TEXT = {
  en: { title: 'What I work with', also: 'Also comfortable with', certs: 'Certifications' },
  es: { title: 'Con qué trabajo', also: 'También manejo', certs: 'Certificaciones' },
}

export default function Skills() {
  const { lang } = useLang()
  const t = TEXT[lang]
  const tr = (s) => (lang === 'es' ? skillsEs[s] ?? s : s)

  return (
    <Section id="skills" title={t.title}>
      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        {Object.entries(skills).map(([group, items], i) => (
          <Reveal key={group} delay={i * 80}>
            <h3 className="font-mono text-sm">
              <span className="text-signal">/</span>
              {groupNames[lang][group]}
            </h3>
            <ul className="mt-4 space-y-2 border-l border-line pl-4">
              {items.map((item) => (
                <li key={item}>{tr(item)}</li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>

      <div className="mt-14 grid gap-8 border-t border-line pt-8 md:grid-cols-2">
        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-muted">{t.also}</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {alsoComfortable.map((s) => (
              <li key={s}>
                <Tag>{tr(s)}</Tag>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-muted">{t.certs}</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {certifications.map((c) => (
              <li key={c.name}>
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-signal">
                  {c.name}
                </a>
                <span className="text-muted"> · {c.issuer}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}