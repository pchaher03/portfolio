export default function Section({ id, title, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line py-24 md:py-32">
      <div className="mx-auto max-w-5xl px-6">
        <p className="font-mono text-sm text-muted">
          <span aria-hidden="true" className="text-signal">$ </span>
          cd ~/<span className="text-ink">{id}</span>
        </p>
        <h2 id={`${id}-title`} className="mt-3 font-display text-4xl md:text-5xl">
          {title}
        </h2>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  )
}