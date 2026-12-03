import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  Check,
  CheckCircle2,
  CircleHelp,
  Copy,
  ExternalLink,
  Globe2,
  LoaderCircle,
  Search,
  TriangleAlert,
} from 'lucide-react'

import { api } from '../services/api'

const NAMESPACE = 'gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop'
const RING_IMPORT = `${NAMESPACE}/ring/v1`
const PULSE_PATH = `${NAMESPACE}/pulse/v1`
const GNOWEB = 'https://onyx.testnets.gno.land'

type Deploy = 'absent' | 'inert' | 'live'

type Status = {
  path: string
  deploy: Deploy
  joined: boolean
}

// Accepts "gno.land/r/g1.../app", "/r/g1.../app" or a pasted gnoweb link.
function normalizePath(input: string): string {
  let value = input.trim()
  try {
    if (/^https?:\/\//i.test(value)) value = new URL(value).pathname
  } catch {
    return ''
  }
  value = value.split('$')[0].replace(/\/+$/, '')
  if (value.startsWith('/r/')) value = `gno.land${value}`
  return /^gno\.land\/r\/[^/\s]+(\/[^/\s]+)+$/.test(value) ? value : ''
}

function buildCode(path: string, title: string): string {
  const parts = path.split('/')
  const owner = parts[2]
  const pkg = (parts[parts.length - 1].replace(/[^a-z0-9_]/gi, '_') || 'app').toLowerCase()
  const safeTitle = title.replace(/\\/g, '').replace(/"/g, '')
  return `package ${pkg}

import "${RING_IMPORT}"

const (
	selfPath = "${path}"
	owner    = address("${owner}")
	title    = "${safeTitle}"
)

// init runs once, when the realm is approved: it adds the realm to PulseLoop.
func init(cur realm) {
	ring.Join(cross(cur), title)
}

// JoinLoop joins again after LeaveLoop. Only the owner can call it.
func JoinLoop(cur realm) {
	assertOwner(cur)
	ring.Join(cross(cur), title)
}

// LeaveLoop removes this realm from PulseLoop. Only the owner can call it.
func LeaveLoop(cur realm) {
	assertOwner(cur)
	ring.Leave(cross(cur))
}

func assertOwner(cur realm) {
	if cur.Previous().Address() != owner {
		panic("only the owner can do this")
	}
}

// Keep your own page and add the footer at the end.
func Render(_ string) string {
	return "# " + title + ring.Footer(selfPath)
}
`
}

function realmLink(path: string): string {
  return `${GNOWEB}/r/${path.replace(/^gno\.land\/r\//, '')}`
}

function helpLink(func_: string, path: string): string {
  return `${GNOWEB}/r/${PULSE_PATH.replace(/^gno\.land\/r\//, '')}$help&func=${func_}&path=${encodeURIComponent(path)}`
}

const cardClass =
  'rounded-[28px] border border-[#DCCFB9] bg-white/50 p-6 shadow-[0_20px_70px_rgba(37,43,37,0.04)] backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.035] dark:shadow-none sm:p-9'

const inputClass =
  'w-full rounded-xl border border-[#DCCFB9] bg-white/60 px-4 py-3.5 text-sm text-[#252B25] outline-none transition duration-200 placeholder:text-[#7D7463] hover:border-[#BDB19C] focus:border-[#315BFF] focus:bg-white focus:ring-4 focus:ring-[#315BFF]/10 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-[#9AA6BA] dark:hover:border-white/20 dark:focus:border-[#8EA7FF] dark:focus:bg-white/[0.07]'

const labelClass = 'mb-2.5 block text-sm font-bold text-[#252B25] dark:text-white'
const mutedClass = 'text-[#5F5E54] dark:text-[#B8BECA]'

function JoinPage() {
  const [pathInput, setPathInput] = useState('')
  const [title, setTitle] = useState('')
  const [path, setPath] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState<Status | null>(null)
  const [checking, setChecking] = useState(false)
  const [copied, setCopied] = useState(false)

  const done = status?.deploy === 'live' && status.joined

  const check = useCallback(async (target: string, quiet: boolean) => {
    if (!quiet) setChecking(true)
    try {
      const { data } = await api.get<Status>(
        `/v1/status?path=${encodeURIComponent(target)}`
      )
      setStatus(data)
      setError('')
    } catch {
      if (!quiet) setError('Could not reach the PulseLoop API. Try again in a moment.')
    } finally {
      if (!quiet) setChecking(false)
    }
  }, [])

  // Keep checking until the realm is in the loop (approval can take a few minutes).
  useEffect(() => {
    if (!path || done) return
    const timer = window.setInterval(() => void check(path, true), 10000)
    return () => window.clearInterval(timer)
  }, [path, done, check])

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const normalized = normalizePath(pathInput)
    if (!normalized) {
      setError('Enter the full realm path, like gno.land/r/g1.../myapp')
      return
    }
    if (title.trim().length > 40) {
      setError('The title can be at most 40 characters.')
      return
    }
    setPath(normalized)
    setStatus(null)
    void check(normalized, false)
  }

  const code = useMemo(
    () => (path ? buildCode(path, title.trim() || path.split('/').pop() || 'My realm') : ''),
    [path, title]
  )

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F0E3CE] px-5 pb-24 pt-32 text-[#252B25] dark:bg-[#111827] dark:text-white sm:px-8">
      <div className="pointer-events-none absolute -right-40 top-32 h-96 w-96 rounded-full bg-[#315BFF]/[0.07] blur-3xl" />

      <div className="relative mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mx-auto mb-12 max-w-3xl text-center"
        >
          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
            Bring your realm <span className="text-[#315BFF]">into the loop.</span>
          </h1>
          <p className={`mx-auto mt-6 max-w-xl text-sm leading-7 sm:text-base ${mutedClass}`}>
            Add a few lines to your Gno realm. When it is approved on the chain it joins
            the loop by itself, and this page shows when it is in.
          </p>
        </motion.div>

        <div className="grid items-start gap-7 lg:grid-cols-[0.8fr_1.2fr]">
          <aside className="rounded-[28px] bg-[#315BFF] p-7 text-white sm:p-9">
            <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
              <Globe2 size={23} />
            </div>
            <h2 className="text-2xl font-extrabold leading-tight tracking-[-0.03em]">
              Three steps
            </h2>
            <ol className="mt-6 space-y-5 text-sm leading-6">
              {[
                ['Enter your realm path', 'It can be a realm you have not deployed yet.'],
                ['Add the code and deploy', 'Copy the join code into your realm and deploy it.'],
                ['Watch it go live', 'The status updates here every 10 seconds.'],
              ].map(([head, body], index) => (
                <li key={head} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                    {index + 1}
                  </span>
                  <span>
                    <span className="block font-bold">{head}</span>
                    <span className="text-white/85">{body}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-8 border-t border-white/25 pt-5 text-xs leading-5 text-white/85">
              Running on the Onyx testnet. Already deployed and cannot change your code?
              You can still be listed by calling <code>Add</code> on the ring from your
              account.
            </p>
          </aside>

          <section className="space-y-7">
            <form onSubmit={onSubmit} className={cardClass}>
              <label htmlFor="path" className={labelClass}>
                Realm path
              </label>
              <input
                id="path"
                className={inputClass}
                value={pathInput}
                onChange={(e) => setPathInput(e.target.value)}
                placeholder="gno.land/r/g1youraddress/myapp"
                autoComplete="off"
                spellCheck={false}
              />

              <label htmlFor="title" className={`${labelClass} mt-6`}>
                Title in the ring <span className={`font-normal ${mutedClass}`}>(optional, up to 40 characters)</span>
              </label>
              <input
                id="title"
                className={inputClass}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My App"
                maxLength={40}
              />

              {error && (
                <p role="alert" className="mt-4 flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400">
                  <TriangleAlert size={16} /> {error}
                </p>
              )}

              <button
                type="submit"
                disabled={checking}
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#315BFF] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#2748d6] disabled:opacity-60"
              >
                {checking ? <LoaderCircle size={16} className="animate-spin" /> : <Search size={16} />}
                Check my realm
              </button>
            </form>

            {path && (
              <div className={cardClass} aria-live="polite">
                <StatusPanel path={path} status={status} />
              </div>
            )}

            {path && !done && (
              <div className={cardClass}>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h3 className="text-lg font-extrabold">Code to add</h3>
                  <button
                    type="button"
                    onClick={copy}
                    className="inline-flex items-center gap-2 rounded-full border border-[#315BFF] px-4 py-2 text-xs font-bold text-[#315BFF] transition hover:bg-[#315BFF] hover:text-white dark:border-[#8EA7FF] dark:text-[#8EA7FF]"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <p className={`mb-4 text-sm leading-6 ${mutedClass}`}>
                  Replace your realm's imports, <code>Render</code> and constants with these, or
                  merge them with your own code. Keep your own page content and the footer.
                </p>
                <pre className="max-h-96 overflow-auto rounded-2xl bg-[#17201A] p-5 text-xs leading-6 text-[#E7F0E4]">
                  <code>{code}</code>
                </pre>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}

function StatusPanel({ path, status }: { path: string; status: Status | null }) {
  if (!status) {
    return (
      <p className={`flex items-center gap-3 text-sm ${mutedClass}`}>
        <LoaderCircle size={18} className="animate-spin" /> Checking the chain…
      </p>
    )
  }

  if (status.deploy === 'live' && status.joined) {
    return (
      <div>
        <p className="flex items-center gap-2 text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 size={22} /> You are in the loop
        </p>
        <p className={`mt-2 text-sm ${mutedClass}`}>
          Your realm is live and listed. Next:
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to={`/member?path=${encodeURIComponent(path)}`}
            className="rounded-full bg-[#315BFF] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2748d6]"
          >
            Open your member page
          </Link>
          <a
            href={helpLink('CheckIn', path)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#315BFF] px-6 py-3 text-sm font-bold text-[#315BFF] dark:border-[#8EA7FF] dark:text-[#8EA7FF]"
          >
            Check in <ExternalLink size={14} />
          </a>
          <a
            href={realmLink(path)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#DCCFB9] px-6 py-3 text-sm font-bold dark:border-white/15"
          >
            View on chain <ExternalLink size={14} />
          </a>
        </div>
        <p className={`mt-4 text-xs leading-5 ${mutedClass}`}>
          Checking in shows your realm is alive. You can do it once every 20 hours, and only
          from the wallet that owns the realm.
        </p>
      </div>
    )
  }

  const message =
    status.deploy === 'absent'
      ? {
          icon: <CircleHelp size={22} />,
          head: 'Nothing deployed at this path yet',
          body: 'Add the code below to your realm and deploy it to Onyx. This page keeps checking.',
        }
      : status.deploy === 'inert'
        ? {
            icon: <LoaderCircle size={22} className="animate-spin" />,
            head: 'Deployed, waiting for approval',
            body: 'This can take a few minutes. If it takes much longer, check that every import path in your realm exists on the chain.',
          }
        : {
            icon: <TriangleAlert size={22} />,
            head: 'Live, but not in the loop',
            body: 'The realm is approved but is not listed. It may have no join code, or it left. Add the code below and call JoinLoop, or list it by calling Add on the ring from your account.',
          }

  return (
    <div>
      <p className="flex items-center gap-2 text-lg font-extrabold">
        {message.icon} {message.head}
      </p>
      <p className={`mt-2 text-sm leading-6 ${mutedClass}`}>{message.body}</p>
    </div>
  )
}

export default JoinPage
