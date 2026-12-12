import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, Copy, LoaderCircle, TriangleAlert, Wallet } from 'lucide-react'

import { NETWORK } from '../services/network'
import { FAUCET_URL, GUESTBOOK_PATH, PULSE_PATH } from '../services/realm'
import { ADENA_URL, explain, ownerOf, shortAddress, useWallet } from '../services/wallet'

type Vouch = { voter: string }

type Props = {
  path: string
  title: string
  vouchers?: Vouch[]
  onChanged: () => void
}

type Outcome = { kind: 'ok' | 'error'; text: string }

const muted = 'text-[#77766C] dark:text-[#B8BECA]'
const inputClass =
  'w-full rounded-xl border border-[#DCCFB9] bg-white/70 px-4 py-3 text-sm text-[#252B25] outline-none transition placeholder:text-[#7D7463] focus:border-[#315BFF] focus:ring-4 focus:ring-[#315BFF]/10 dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-[#9AA6BA]'
const primary =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[#315BFF] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2448D8] disabled:cursor-not-allowed disabled:opacity-50'
const quiet =
  'inline-flex items-center gap-2 rounded-full border border-[#315BFF] px-6 py-3 text-sm font-bold text-[#315BFF] transition hover:bg-[#315BFF]/10 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#8EA7FF] dark:text-[#8EA7FF]'

// Every action here is a call to the pulse realm, except signing the guestbook.
const PULSE_PATH_FOR: Record<string, string> = { sign: GUESTBOOK_PATH }

function ActionPanel({ path, title, vouchers = [], onChanged }: Props) {
  const wallet = useWallet()
  const [note, setNote] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState('')
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [copied, setCopied] = useState(false)
  const timers = useRef<number[]>([])
  const [params] = useSearchParams()
  const focusCheckIn = params.get('checkin') === '1'

  // A reminder link (?checkin=1) scrolls to the check-in block.
  useEffect(() => {
    if (!focusCheckIn) return
    const t = window.setTimeout(() => {
      document.getElementById('checkin-block')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 600)
    return () => window.clearTimeout(t)
  }, [focusCheckIn])

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((t) => window.clearTimeout(t))
  }, [])

  const connected = wallet.status === 'connected'
  const owner = ownerOf(path)
  const isOwner = connected && wallet.address === owner
  const isGuestbook = path === GUESTBOOK_PATH
  const hasVouched = connected && vouchers.some((v) => v.voter === wallet.address)
  const lowBalance = connected && wallet.balance !== null && wallet.balance < 0.2

  async function run(key: string, func: string, args: string[], done: string) {
    setBusy(key)
    setOutcome(null)
    try {
      await wallet.call(PULSE_PATH_FOR[key] ?? PULSE_PATH, func, args)
      setOutcome({ kind: 'ok', text: done })
      if (key === 'vouch') setNote('')
      if (key === 'sign') setMessage('')
      // The page reads the chain through our API, which caches for a few seconds.
      timers.current.push(window.setTimeout(onChanged, 6000), window.setTimeout(onChanged, 16000))
    } catch (e) {
      setOutcome({ kind: 'error', text: explain(e) })
    } finally {
      setBusy('')
    }
  }

  async function connect() {
    setOutcome(null)
    try {
      await wallet.connect()
    } catch (e) {
      setOutcome({ kind: 'error', text: explain(e) })
    }
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(wallet.address)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const card =
    'rounded-2xl border border-[#e4d8c5] bg-white/40 p-6 dark:border-white/10 dark:bg-white/[0.03] md:p-8'

  // 1. No wallet in this browser.
  if (wallet.status === 'unavailable') {
    return (
      <section className="mt-12">
        <div className={card}>
          <h2 className="text-xl font-bold">Take part</h2>
          <p className={`mt-2 text-sm leading-6 ${muted}`}>
            To vouch, check in or sign, you need the Adena wallet, a browser extension for Gno.land.
            It takes about two minutes to set up, then everything happens on this page.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={ADENA_URL} target="_blank" rel="noopener noreferrer" className={primary}>
              Get Adena
            </a>
            <button type="button" className={quiet} onClick={() => window.location.reload()}>
              I installed it
            </button>
          </div>
          <p className={`mt-4 text-xs leading-5 ${muted}`}>
            Adena works in Chrome and similar browsers on a computer. After installing it, create an
            account and reload this page.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="mt-12">
      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Take part</h2>

          {connected ? (
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#315BFF]/10 px-3 py-1.5 font-semibold text-[#315BFF] dark:text-[#8EA7FF]">
                <Wallet size={13} />
                {shortAddress(wallet.address)}
                {wallet.balance !== null && <span>· {wallet.balance.toFixed(2)} GNOT</span>}
              </span>
              <button type="button" onClick={wallet.forget} className={`underline ${muted}`}>
                Disconnect
              </button>
            </div>
          ) : (
            <button type="button" onClick={connect} disabled={wallet.status === 'connecting'} className={primary}>
              {wallet.status === 'connecting' ? <LoaderCircle size={15} className="animate-spin" /> : <Wallet size={15} />}
              Connect wallet
            </button>
          )}
        </div>

        <p className={`mt-2 text-sm leading-6 ${muted}`}>
          {connected
            ? `Adena will ask you to approve each action. Everything runs on the ${NETWORK.label}.`
            : `Connect Adena to act on this page. It switches to the ${NETWORK.label} for you.`}
        </p>

        {lowBalance && (
          <div className="mt-5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm leading-6">
            <p className="font-semibold">
              {NETWORK.isTestnet ? 'Your account has little testnet GNOT.' : 'Your account has little GNOT.'}
            </p>
            <p className={muted}>
              {FAUCET_URL
                ? 'Each action costs a small amount of it. Copy your address and ask the faucet for some, then come back to this tab.'
                : 'Each action costs a small amount of it. Copy your address, send some GNOT to it, then come back to this tab.'}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" onClick={copyAddress} className={quiet}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy my address'}
              </button>
              {FAUCET_URL && (
                <a href={FAUCET_URL} target="_blank" rel="noopener noreferrer" className={primary}>
                  Open the faucet
                </a>
              )}
            </div>
          </div>
        )}

        {/* Vouch */}
        <div className="mt-7 border-t border-[#e4d8c5] pt-6 dark:border-white/10">
          <h3 className="text-base font-bold">Vouch for {title}</h3>
          <p className={`mt-1 text-sm leading-6 ${muted}`}>
            Tell visitors this realm is worth a look. Add a short note if you like. About 0.15 GNOT, most of
            it a refundable deposit.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              className={inputClass}
              value={note}
              maxLength={80}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note, up to 80 characters"
              aria-label="Note for your vouch"
              disabled={isOwner}
            />
            <button
              type="button"
              className={`${primary} shrink-0`}
              disabled={busy !== '' || isOwner}
              onClick={() =>
                connected ? run('vouch', 'Vouch', [path, note.trim()], 'Vouched. It will appear here in a few seconds.') : connect()
              }
            >
              {busy === 'vouch' && <LoaderCircle size={15} className="animate-spin" />}
              {connected ? 'Vouch' : 'Connect to vouch'}
            </button>
          </div>
          {isOwner && <p className={`mt-2 text-xs ${muted}`}>This is your realm, and you cannot vouch for it.</p>}
          {hasVouched && (
            <button
              type="button"
              className={`mt-3 text-xs underline ${muted}`}
              disabled={busy !== ''}
              onClick={() => run('unvouch', 'Unvouch', [path], 'Your vouch was taken back.')}
            >
              Take back my vouch
            </button>
          )}
        </div>

        {/* Check in */}
        <div
          id="checkin-block"
          className={`mt-6 border-t border-[#e4d8c5] pt-6 dark:border-white/10 ${
            focusCheckIn ? 'rounded-xl ring-2 ring-[#315BFF]/40 ring-offset-8 ring-offset-transparent' : ''
          }`}
        >
          <h3 className="text-base font-bold">Check in</h3>
          <p className={`mt-1 text-sm leading-6 ${muted}`}>
            The owner shows this realm is still running. Once per UTC day, about 0.07 GNOT.
          </p>
          <div className="mt-4">
            <button
              type="button"
              className={quiet}
              disabled={busy !== '' || (connected && !isOwner)}
              onClick={() =>
                connected ? run('checkin', 'CheckIn', [path], 'Checked in. Your realm shows as alive.') : connect()
              }
            >
              {busy === 'checkin' && <LoaderCircle size={15} className="animate-spin" />}
              {connected ? 'Check in as owner' : 'Connect to check in'}
            </button>
            {connected && !isOwner && <p className={`mt-2 text-xs ${muted}`}>Only the owner of this realm can check in.</p>}
          </div>
        </div>

        {/* Guestbook */}
        {isGuestbook && (
          <div className="mt-6 border-t border-[#e4d8c5] pt-6 dark:border-white/10">
            <h3 className="text-base font-bold">Sign the guestbook</h3>
            <p className={`mt-1 text-sm leading-6 ${muted}`}>
              Leave a line for the next visitor. Each address keeps its latest 5 lines. About 0.1 GNOT.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                className={inputClass}
                value={message}
                maxLength={120}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Your line, up to 120 characters"
                aria-label="Your guestbook line"
              />
              <button
                type="button"
                className={`${primary} shrink-0`}
                disabled={busy !== '' || (connected && message.trim() === '')}
                onClick={() => (connected ? run('sign', 'Sign', [message.trim()], 'Signed. Your line is in the book.') : connect())}
              >
                {busy === 'sign' && <LoaderCircle size={15} className="animate-spin" />}
                {connected ? 'Sign' : 'Connect to sign'}
              </button>
            </div>
          </div>
        )}

        {outcome && (
          <p
            role="status"
            className={`mt-6 flex items-start gap-2 text-sm font-medium ${
              outcome.kind === 'ok' ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
            }`}
          >
            {outcome.kind === 'ok' ? <Check size={16} className="mt-0.5 shrink-0" /> : <TriangleAlert size={16} className="mt-0.5 shrink-0" />}
            {outcome.text}
          </p>
        )}

        <p className={`mt-6 text-xs leading-5 ${muted}`}>
          A vouch is a community signal, not proof of trust, because any wallet can give one.
          {FAUCET_URL && (
            <>
              {' '}
              Testnet GNOT has no value; you can get some from{' '}
              <a href={FAUCET_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                faucet.gno.land
              </a>
              .
            </>
          )}
        </p>
      </div>
    </section>
  )
}

export default ActionPanel
