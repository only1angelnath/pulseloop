import { useState } from 'react'
import { Bell, Check, ExternalLink, LoaderCircle, TriangleAlert } from 'lucide-react'

import { api, ApiError } from '../services/api'

type State =
  | { kind: 'idle' }
  | { kind: 'busy' }
  | { kind: 'ready'; url: string }
  | { kind: 'error'; text: string }

const primary =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[#315BFF] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#2448D8] disabled:cursor-not-allowed disabled:opacity-50'

function problem(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 503) return 'Reminders are not switched on right now.'
    if (e.status === 429) return 'Too many requests. Try again in a while.'
    if (e.status === 400) return 'That address was not accepted.'
  }
  return 'Could not reach the server. Try again.'
}

// Offers a daily Telegram reminder to check in. The link it makes works once and lasts 15 minutes.
function TelegramReminder({ address }: { address: string }) {
  const [state, setState] = useState<State>({ kind: 'idle' })

  async function start() {
    setState({ kind: 'busy' })
    try {
      const { data } = await api.post<{ url: string }>('/v1/telegram/link', { address })
      // Only ever link to Telegram, whatever the server answers.
      if (typeof data.url !== 'string' || !data.url.startsWith('https://t.me/')) throw new Error('unexpected link')
      setState({ kind: 'ready', url: data.url })
    } catch (e) {
      setState({ kind: 'error', text: problem(e) })
    }
  }

  return (
    <div className="mt-6 border-t border-[#e4d8c5] pt-6 dark:border-white/10">
      <h3 className="text-base font-bold">Daily reminder on Telegram</h3>
      <p className="mt-2 text-sm leading-6 text-[#77766C] dark:text-[#B8BECA]">
        Get one message a day, around 08:00 UTC (09:00 in Lagos), when a realm of yours has not checked in yet. Anyone
        can ask for a link for any address, but the reminders go only to the chat that opens the link. Checking in
        still needs the Adena wallet in a desktop browser. Send /stop in the chat to stop. If this chat is already linked, the bot tells you so and nothing changes.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {state.kind === 'ready' ? (
          <a href={state.url} target="_blank" rel="noopener noreferrer" className={primary}>
            <ExternalLink size={14} />
            Open Telegram
          </a>
        ) : (
          <button type="button" className={primary} disabled={state.kind === 'busy'} onClick={() => void start()}>
            {state.kind === 'busy' ? <LoaderCircle size={14} className="animate-spin" /> : <Bell size={14} />}
            Remind me on Telegram
          </button>
        )}
      </div>

      {state.kind === 'ready' && (
        <p role="status" className="mt-3 flex items-start gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <Check size={14} className="mt-0.5 shrink-0" />
          Press Start in Telegram to finish. This link works once and expires in 15 minutes.
        </p>
      )}
      {state.kind === 'error' && (
        <p role="status" className="mt-3 flex items-start gap-2 text-xs font-medium text-red-600 dark:text-red-400">
          <TriangleAlert size={14} className="mt-0.5 shrink-0" />
          {state.text}
        </p>
      )}
    </div>
  )
}

export default TelegramReminder
