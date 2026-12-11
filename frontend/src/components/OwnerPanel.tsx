import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Clock, LoaderCircle, TriangleAlert } from 'lucide-react'

import { api } from '../services/api'
import { nextCheckInAt, PULSE_PATH, RING_IMPORT } from '../services/realm'
import { explain, useWallet } from '../services/wallet'
import TelegramReminder from './TelegramReminder'

type Row = { path: string; title: string; kind: string; last: string | null }
type Outcome = { ok: boolean; text: string }
type Props = { onChanged?: () => void }

const primary =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[#315BFF] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#2448D8] disabled:cursor-not-allowed disabled:opacity-50'

const danger =
  'inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50'

const quiet =
  'inline-flex items-center justify-center gap-2 rounded-full border border-[#252B25]/15 px-5 py-2.5 text-xs font-bold transition hover:border-[#315BFF]/40 hover:text-[#315BFF] disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:hover:text-[#8EA7FF]'

function left(ms: number): string {
  const total = Math.ceil(ms / 60000)
  const h = Math.floor(total / 60)
  const m = total % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

// Lists the ring members under the connected wallet's address, with a one-click check-in.
function OwnerPanel({ onChanged }: Props) {
  const wallet = useWallet()
  const [rows, setRows] = useState<Row[]>([])
  const [now, setNow] = useState(() => Date.now())
  const [busy, setBusy] = useState('')
  const [notes, setNotes] = useState<Record<string, Outcome | undefined>>({})
  const [reload, setReload] = useState(0)
  const [confirming, setConfirming] = useState('')
  const [removed, setRemoved] = useState<string[]>([])

  const address = wallet.status === 'connected' ? wallet.address : ''
  const prefix = `gno.land/r/${address}/`

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!address) return
    let cancelled = false
    const owned = `gno.land/r/${address}/`

    async function load() {
      try {
        const { data } = await api.get<{ members: { path: string; title: string; kind: string }[] }>('/v1/members')
        const mine = (data.members ?? []).filter((m) => m.path.startsWith(owned))
        const found = await Promise.all(
          mine.map(async (m): Promise<Row> => {
            try {
              const res = await api.get<{ pulse: { checkIn: { last: string } | null } | null }>(
                `/v1/member?path=${encodeURIComponent(m.path)}`
              )
              return { path: m.path, title: m.title, kind: m.kind, last: res.data.pulse?.checkIn?.last ?? null }
            } catch {
              return { path: m.path, title: m.title, kind: m.kind, last: null }
            }
          })
        )
        if (!cancelled) setRows(found)
      } catch {
        /* keep what is shown */
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [address, reload])

  const mine = rows.filter((r) => address && r.path.startsWith(prefix))
  if (!address || mine.length === 0) return null

  async function checkIn(row: Row) {
    setBusy(row.path)
    setNotes((prev) => {
      const next = { ...prev }
      delete next[row.path]
      return next
    })
    try {
      await wallet.call(PULSE_PATH, 'CheckIn', [row.path])
      setRows((prev) => prev.map((r) => (r.path === row.path ? { ...r, last: new Date().toISOString() } : r)))
      setNotes((prev) => ({ ...prev, [row.path]: { ok: true, text: 'Checked in. Your realm shows as alive.' } }))
      window.setTimeout(() => {
        setReload((k) => k + 1)
        onChanged?.()
      }, 8000)
    } catch (e) {
      setNotes((prev) => ({ ...prev, [row.path]: { ok: false, text: explain(e) } }))
    } finally {
      setBusy('')
    }
  }

  async function removeFromLoop(row: Row) {
    setBusy(row.path)
    setConfirming('')
    setNotes((prev) => {
      const next = { ...prev }
      delete next[row.path]
      return next
    })
    try {
      await wallet.call(RING_IMPORT, 'Drop', [row.path])
      setRemoved((prev) => [...prev, row.path])
      setNotes((prev) => ({ ...prev, [row.path]: { ok: true, text: 'Removed. It leaves the loop in a few seconds.' } }))
      window.setTimeout(() => {
        setReload((k) => k + 1)
        onChanged?.()
      }, 8000)
    } catch (e) {
      setNotes((prev) => ({ ...prev, [row.path]: { ok: false, text: explain(e) } }))
    } finally {
      setBusy('')
    }
  }

  return (
    <section className="my-10">
      <div className="rounded-2xl border border-[#e4d8c5] bg-white/40 p-6 dark:border-white/10 dark:bg-white/[0.03] md:p-8">
        <h2 className="text-xl font-bold">Your realms</h2>
        <p className="mt-2 text-sm leading-6 text-[#77766C] dark:text-[#B8BECA]">
          Realms in the loop under your address. Check in to show each one is still running. You can check in
          once per UTC day; a new day starts at 00:00 UTC.
        </p>

        <ul className="mt-5 divide-y divide-[#e4d8c5] dark:divide-white/10">
          {mine.map((row) => {
            const dueAt = row.last ? nextCheckInAt(Date.parse(row.last)) : 0
            const remaining = dueAt - now
            const due = remaining <= 0
            const note = notes[row.path]
            const gone = removed.includes(row.path)
            return (
              <li key={row.path} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <Link
                      to={`/member?path=${encodeURIComponent(row.path)}`}
                      className="font-bold hover:text-[#315BFF] dark:hover:text-[#8EA7FF]"
                    >
                      {row.title}
                    </Link>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#77766C] dark:text-[#B8BECA]">
                      <Clock size={13} />
                      {row.last
                        ? due
                          ? 'Due now'
                          : `Next check-in in ${left(remaining)}`
                        : 'Never checked in'}
                    </p>
                  </div>

                  <button
                    type="button"
                    className={primary}
                    disabled={busy !== '' || !due || gone}
                    onClick={() => void checkIn(row)}
                  >
                    {busy === row.path && <LoaderCircle size={14} className="animate-spin" />}
                    Check in now
                  </button>
                </div>

                {!gone && (
                  <div className="mt-3">
                    {confirming === row.path ? (
                      <div className="rounded-xl border border-[#e4d8c5] bg-white/50 p-4 text-xs leading-5 dark:border-white/10 dark:bg-white/[0.04]">
                        <p>
                          Remove {row.title} from the loop? Its neighbours will link past it.{' '}
                          {row.kind === 'listed'
                            ? 'You can list it again from the Join page.'
                            : 'It joined with its own code, so it can only come back when that code calls Join again.'}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button type="button" className={danger} disabled={busy !== ''} onClick={() => void removeFromLoop(row)}>
                            Yes, remove it
                          </button>
                          <button type="button" className={quiet} onClick={() => setConfirming('')}>
                            Keep it
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="text-xs font-bold text-[#77766C] underline-offset-2 hover:text-red-600 hover:underline disabled:opacity-50 dark:text-[#B8BECA] dark:hover:text-red-400"
                        disabled={busy !== ''}
                        onClick={() => setConfirming(row.path)}
                      >
                        Remove from the loop
                      </button>
                    )}
                  </div>
                )}

                {note && (
                  <p
                    role="status"
                    className={`mt-3 flex items-start gap-2 text-xs font-medium ${
                      note.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {note.ok ? (
                      <Check size={14} className="mt-0.5 shrink-0" />
                    ) : (
                      <TriangleAlert size={14} className="mt-0.5 shrink-0" />
                    )}
                    {note.text}
                  </p>
                )}
              </li>
            )
          })}
        </ul>

        <TelegramReminder address={address} />
      </div>
    </section>
  )
}

export default OwnerPanel
