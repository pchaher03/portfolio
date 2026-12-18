import Tag from './ui/Tag'

export default function ProjectCard({ project, index }) {
  const { title, pillar, summary, impact, role, stack, links } = project
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-line p-6 transition-colors hover:border-ink">
      <div className="flex items-baseline justify-between font-mono text-xs text-muted">
        <span>{String(index + 1).padStart(2, '0')}</span>
        <span className="uppercase tracking-widest">{pillar}</span>
      </div>
      <h3 className="mt-4 font-display text-3xl">{title}</h3>
      <p className="mt-2 text-ink">{summary}</p>
      <p className="mt-4 border-l-2 border-signal pl-3 font-mono text-sm">{impact}</p>
      <p className="mt-3 text-sm text-muted">{role}</p>
      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tech stack">
        {stack.map((s) => <li key={s}><Tag>{s}</Tag></li>)}
      </ul>
      <div className="mt-auto flex gap-4 pt-6 text-sm">
        {links.code && <a className="underline decoration-line underline-offset-4 hover:decoration-signal" href={links.code}>Code<span className="sr-only"> for {title}</span></a>}
        {links.writeup && <a className="underline decoration-line underline-offset-4 hover:decoration-signal" href={links.writeup}>Write-up<span className="sr-only"> for {title}</span></a>}
        {links.live && <a className="underline decoration-line underline-offset-4 hover:decoration-signal" href={links.live}>Live<span className="sr-only"> demo of {title}</span></a>}
      </div>
    </article>
  )
}