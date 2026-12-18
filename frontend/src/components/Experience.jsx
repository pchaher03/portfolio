import Section from './ui/Section'
import Reveal from './ui/Reveal'
import { experience } from '../data/experience'
import { useLang } from '../i18n/LanguageContext'

export default function Experience() {
  const { lang } = useLang()

  return (
    <Section id="experience" title={lang === 'es' ? 'Experiencia práctica' : 'Hands-on experience'}>
      <ol className="space-y-12">
        {experience[lang].map((job, i) => (
          <li key={`${job.company}-${job.role}`}>
            <Reveal delay={i * 80} className="grid gap-2 md:grid-cols-[11rem_1fr] md:gap-8">
              <p className="font-mono text-xs text-muted md:pt-2">{job.period}</p>
              <div>
                <h3 className="text-xl">
                  {job.role} <span className="text-muted">· {job.company}</span>
                </h3>
                <p className="mt-1 font-mono text-xs text-muted">{job.location}</p>
                <ul className="mt-4 space-y-2">
                  {job.points.map((point) => (
                    <li key={point} className="flex gap-3 text-ink/90">
                      <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-signal" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  )
}