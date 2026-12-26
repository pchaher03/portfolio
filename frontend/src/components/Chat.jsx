import { useEffect, useRef, useState } from 'react'
import { profile } from '../data/profile'
import { useLang } from '../i18n/LanguageContext'

const TEXT = {
  en: {
    open: 'Ask about me',
    close: 'Close chat',
    title: 'Ask about me',
    intro: 'An AI assistant that knows my projects, my experience and what I am doing now.',
    placeholder: 'Ask a question',
    send: 'Send',
    thinking: 'Thinking…',
    you: 'You',
    bot: 'Assistant',
    note: 'AI answers can be wrong. Please don’t share personal information.',
    examples: ['What is Pablo doing now?', 'What has he built with Go?', 'How can I contact him?'],
    busy: 'Too many questions right now. Try again later or email me:',
    failed: 'That didn’t work. Try again or email me:',
  },
  es: {
    open: 'Pregunta sobre mí',
    close: 'Cerrar chat',
    title: 'Pregunta sobre mí',
    intro: 'Un asistente de IA que conoce mis proyectos, mi experiencia y lo que hago ahora.',
    placeholder: 'Escribe una pregunta',
    send: 'Enviar',
    thinking: 'Pensando…',
    you: 'Tú',
    bot: 'Asistente',
    note: 'La IA puede equivocarse. No compartas información personal.',
    examples: ['¿Qué hace Pablo ahora?', '¿Qué ha construido con Go?', '¿Cómo lo contacto?'],
    busy: 'Hay demasiadas preguntas ahora. Intenta más tarde o escríbeme:',
    failed: 'Algo falló. Intenta de nuevo o escríbeme:',
  },
}

export default function Chat() {
  const { lang } = useLang()
  const t = TEXT[lang]
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([]) // { id, role: 'user' | 'assistant', text }
  const [input, setInput] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | busy | failed
  const buttonRef = useRef(null)
  const panelRef = useRef(null)
  const inputRef = useRef(null)
  const logRef = useRef(null)
  const loading = status === 'loading'

  // While the panel is open: Escape closes it, and closing it returns the focus to the
  // button. On touch screens we don't focus the text box, because that would pop up the
  // keyboard over the example questions.
  useEffect(() => {
    if (!open) return
    const button = buttonRef.current
    const hasMouse = window.matchMedia('(pointer: fine)').matches
    const target = hasMouse ? inputRef.current : panelRef.current
    target?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      button?.focus()
    }
  }, [open])

  // Keep the newest message in view.
  useEffect(() => {
    const log = logRef.current
    if (open && log && (messages.length || loading)) log.scrollTop = log.scrollHeight
  }, [open, messages, loading])

  const ask = async (question) => {
    const text = question.trim()
    if (!text || loading) return
    const next = [...messages, { id: crypto.randomUUID(), role: 'user', text }]
    setMessages(next)
    setInput('')
    setStatus('loading')

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          messages: next.slice(-9).map((m) => ({ role: m.role, text: m.text })),
        }),
      })
      if (!response.ok) throw new Error(String(response.status))
      const { answer } = await response.json()
      setMessages([...next, { id: crypto.randomUUID(), role: 'assistant', text: answer }])
      setStatus('idle')
    } catch (error) {
      // Put the question back in the box so the visitor can retry.
      setMessages(messages)
      setInput(text)
      setStatus(error.message === '429' ? 'busy' : 'failed')
    }
  }

  const onSubmit = (event) => {
    event.preventDefault()
    ask(input)
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`fixed right-4 bottom-4 z-40 rounded-full bg-ink px-5 py-3 text-sm text-paper shadow-lg transition-colors hover:bg-signal md:right-6 md:bottom-6 ${open ? 'invisible' : ''}`}
      >
        {t.open}
      </button>

      {open && (
        <dialog
          open
          ref={panelRef}
          aria-labelledby="chat-title"
          tabIndex={-1}
          className="fixed inset-2 z-50 m-0 flex h-auto max-h-none w-auto max-w-none flex-col rounded-2xl border border-line bg-paper text-ink shadow-2xl sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[34rem] sm:max-h-[calc(100dvh-3rem)] sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-line py-2 pr-2 pl-5">
            <h2 id="chat-title" className="font-display text-2xl">
              {t.title}
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.close}
              className="flex size-11 items-center justify-center rounded-full text-2xl text-muted transition-colors hover:text-ink"
            >
              ×
            </button>
          </div>

          <div ref={logRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5">
            {messages.length === 0 && !loading && (
              <>
                <p className="text-sm text-muted">{t.intro}</p>
                <div className="mt-5 flex flex-col items-start gap-2">
                  {t.examples.map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => ask(example)}
                      className="rounded-full border border-line px-4 py-2.5 text-left text-sm transition-colors hover:border-ink"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div role="log" aria-live="polite" className="space-y-4">
              {messages.map((message) => (
                <div key={message.id}>
                  <p className="font-mono text-xs text-muted">
                    {message.role === 'user' ? t.you : t.bot}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed break-words whitespace-pre-wrap">
                    {message.text}
                  </p>
                </div>
              ))}
              {loading && <p className="font-mono text-xs text-signal">{t.thinking}</p>}
            </div>
          </div>

          <div className="border-t border-line p-4">
            {(status === 'busy' || status === 'failed') && (
              <p role="alert" className="mb-3 text-sm">
                {t[status]}{' '}
                <a href={`mailto:${profile.email}`} className="break-all underline underline-offset-4">
                  {profile.email}
                </a>
              </p>
            )}
            <form onSubmit={onSubmit} className="flex gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={500}
                placeholder={t.placeholder}
                aria-label={t.placeholder}
                className="min-w-0 flex-1 rounded-full border border-line bg-transparent px-4 py-2.5 text-base"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="rounded-full bg-ink px-5 py-2.5 text-sm text-paper transition-colors hover:bg-signal disabled:opacity-40"
              >
                {t.send}
              </button>
            </form>
            <p className="mt-3 text-xs text-muted">{t.note}</p>
          </div>
        </dialog>
      )}
    </>
  )
}