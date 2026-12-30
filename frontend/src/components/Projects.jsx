import Section from './ui/Section'
import ProjectCard from './ProjectCard'
import Reveal from './ui/Reveal'
import { projects } from '../data/projects'
import { useLang } from '../i18n/LanguageContext'

const TEXT = {
  en: { title: "Things I've built", more: 'More projects' },
  es: { title: 'Lo que he construido', more: 'Más proyectos' },
}

export default function Projects() {
  const { lang } = useLang()
  const t = TEXT[lang]
  const list = projects.map((p) => (lang === 'es' ? { ...p, ...p.es } : p))
  const featured = list.filter((p) => p.featured)
  const more = list.filter((p) => !p.featured)

  return (
    <Section id="projects" title={t.title}>
      <div className="grid gap-6 md:grid-cols-2">
        {featured.map((p, i) => (
          // With an odd number of cards, the last one fills the row.
          <Reveal key={p.slug} delay={(i % 2) * 100} className="h-full md:last:odd:col-span-2">
            <ProjectCard project={p} index={i} />
          </Reveal>
        ))}
      </div>

      {more.length > 0 && (
        <div className="mt-14 border-t border-line pt-8">
          <h3 className="font-mono text-xs uppercase tracking-widest text-muted">{t.more}</h3>
          <ul className="mt-4 divide-y divide-line">
            {more.map((p) => (
              <li key={p.slug} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <a
                  href={p.links.code ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-signal"
                >
                  {p.title}
                </a>
                <span className="font-mono text-xs text-muted">{p.stack.join(' · ')}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  )
}