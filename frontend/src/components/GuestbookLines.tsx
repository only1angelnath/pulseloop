import { useEffect, useState } from 'react'
import { MessageSquare } from 'lucide-react'

import { api } from '../services/api'

interface Line {
  by: string
  text: string
}

interface Book {
  count: number
  lines: Line[]
}

interface Props {
  // Changes after the member page reloads, so a line you just signed shows up.
  reloadKey: number
}

const muted = 'text-[#77766C] dark:text-[#B8BECA]'

// The latest lines of the PulseLoop guestbook, newest first. Lines are other people's text, so they are
// only ever shown as plain text.
function GuestbookLines({ reloadKey }: Props) {
  const [book, setBook] = useState<Book | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    api
      .get<Book>('/v1/guestbook', { signal: controller.signal })
      .then((response) => {
        setBook(response.data)
        setFailed(false)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [reloadKey])

  return (
    <section className="mt-8 rounded-2xl border border-[#e4d8c5] bg-white/40 p-6 transition-colors duration-300 dark:border-white/10 dark:bg-white/[0.03] md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Latest lines</h2>
          <p className={`mt-1 text-sm ${muted}`}>
            {book && book.count > 0
              ? `${book.count} in the book, newest first.`
              : 'Lines left by visitors, newest first.'}
          </p>
        </div>
        <MessageSquare size={22} className="mt-1 shrink-0 text-[#315BFF] dark:text-[#8EA7FF]" aria-hidden="true" />
      </div>

      {failed && !book && <p className={`mt-5 text-sm ${muted}`}>The lines cannot be loaded right now. Try again in a moment.</p>}

      {!failed && !book && <p className={`mt-5 text-sm ${muted}`}>Loading…</p>}

      {book && book.lines.length === 0 && <p className={`mt-5 text-sm ${muted}`}>No lines yet. Be the first.</p>}

      {book && book.lines.length > 0 && (
        <ul className="mt-5 divide-y divide-[#e4d8c5] dark:divide-white/10">
          {book.lines.map((line, i) => (
            <li key={`${i}-${line.by}`} className="py-3">
              <p className="break-words text-sm leading-6">{line.text}</p>
              <p className={`mt-0.5 font-mono text-xs ${muted}`}>{line.by}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default GuestbookLines
