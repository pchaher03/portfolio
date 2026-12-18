import { useEffect, useState } from 'react'
import useReducedMotion from '../hooks/useReducedMotion'

const LINES = [
  ['starting api.service', 'python · fastapi · uvicorn'],
  ['mounting s3://site', 'aws · s3 · cloudfront'],
  ['terraform apply', 'route 53 · iam'],
  ['starting llm.service', 'ollama · prompts · evals'],
  ['reached target', 'portfolio.target'],
]

export default function BootLog() {
  const reduced = useReducedMotion()
  const [step, setStep] = useState(0)

  const shown = reduced ? LINES.length : step

  useEffect(() => {
    if (reduced || step >= LINES.length) return
    const id = setTimeout(() => setStep((n) => n + 1), 450)
    return () => clearTimeout(id)
  }, [step, reduced])

  return (
    <pre aria-hidden="true" className="mt-10 min-h-36 font-mono text-xs leading-6 text-muted sm:text-sm">
      {LINES.slice(0, shown).map(([task, detail]) => (
        <div key={task}>
          <span className="text-signal">[ ok ]</span> {task.padEnd(22, '.')} {detail}
        </div>
      ))}
      {shown >= LINES.length && (
        <div>&gt; ready<span className="animate-pulse">_</span></div>
      )}
    </pre>
  )
}