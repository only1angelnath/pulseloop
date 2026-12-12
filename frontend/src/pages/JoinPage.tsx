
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
import ListWithWallet from '../components/ListWithWallet'
import { NETWORK } from '../services/network'

const NAMESPACE = 'gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop'
const RING_IMPORT = `${NAMESPACE}/ring/v1`
const GNOWEB = NETWORK.gnowebUrl

type Deploy = 'absent' | 'inert' | 'live'

type Status = {
  path: string
  deploy: Deploy
  joined: boolean
}

// Normalize a Gno realm path.
function normalizePath(input: string): string {
  let value = input.trim()

  try {
    if (/^https?:\/\//i.test(value)) {
      value = new URL(value).pathname
    }
  } catch {
    return ''
  }

  value = value.split('$')[0].replace(/\/+$/, '')

  if (value.startsWith('/r/')) {
    value = `gno.land${value}`
  }

  return /^gno\.land\/r\/[^/\s]+(\/[^/\s]+)+$/.test(value)
    ? value
    : ''
}

function buildCode(path: string, title: string, description: string): string {
  const parts = path.split('/')
  const owner = parts[2]

  const pkg = (
    parts[parts.length - 1].replace(/[^a-z0-9_]/gi, '_') || 'app'
  ).toLowerCase()

  const clean = (s: string) => s.replace(/[\\"\r\n]+/g, ' ').trim()
  const safeTitle = clean(title)
  const safeDescription = clean(description)

  return `package ${pkg}

import "${RING_IMPORT}"

const (
    selfPath = "${path}"
    owner    = address("${owner}")
    title    = "${safeTitle}"
    about    = "${safeDescription}"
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

// The first paragraph of your page is shown as your description in PulseLoop.
// Keep your own content, and keep the footer at the end.
func Render(_ string) string {
    return "# " + title + "\\n\\n" + about + ring.Footer(selfPath)
}
`
}

function realmLink(path: string): string {
  return `${GNOWEB}/r/${path.replace(/^gno\.land\/r\//, '')}`
}

const cardClass =
  'w-full min-w-0 rounded-[24px] sm:rounded-[28px] border border-[#DCCFB9] bg-white/50 p-5 shadow-[0_20px_70px_rgba(37,43,37,0.04)] backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.035] dark:shadow-none sm:p-7 lg:p-9'

const inputClass =
  'block w-full min-w-0 max-w-full rounded-xl border border-[#DCCFB9] bg-white/60 px-4 py-3.5 text-sm text-[#252B25] outline-none transition duration-200 placeholder:text-[#7D7463] hover:border-[#BDB19C] focus:border-[#315BFF] focus:bg-white focus:ring-4 focus:ring-[#315BFF]/10 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:placeholder:text-[#9AA6BA] dark:hover:border-white/20 dark:focus:border-[#8EA7FF] dark:focus:bg-white/[0.07]'

const labelClass =
  'mb-2.5 block text-sm font-bold text-[#252B25] dark:text-white'

const mutedClass = 'text-[#5F5E54] dark:text-[#B8BECA]'

function JoinPage() {
  const [pathInput, setPathInput] = useState('')
  const [title, setTitle] = useState('')
  const [about, setAbout] = useState('')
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
      if (!quiet) {
        setError(
          'Could not reach the PulseLoop API. Try again in a moment.'
        )
      }
    } finally {
      if (!quiet) setChecking(false)
    }
  }, [])

  // Keep checking until the realm joins the loop.
  useEffect(() => {
    if (!path || done) return

    const timer = window.setInterval(() => {
      void check(path, true)
    }, 10000)

    return () => window.clearInterval(timer)
  }, [path, done, check])

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()

    const normalized = normalizePath(pathInput)

    if (!normalized) {
      setError(
        'Enter the full realm path, like gno.land/r/g1.../myapp'
      )
      return
    }

    if (title.trim().length > 40) {
      setError('The title can be at most 40 characters.')
      return
    }

    setPath(normalized)
    setStatus(null)
    setError('')

    void check(normalized, false)
  }

  const code = useMemo(
    () =>
      path
        ? buildCode(
            path,
            title.trim() || path.split('/').pop() || 'My realm',
            about
          )
        : '',
    [path, title, about]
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
    <main className="relative min-h-screen w-full min-w-0 overflow-x-clip bg-[#F0E3CE] px-4 pb-20 pt-24 text-[#252B25] dark:bg-[#111827] dark:text-white sm:px-6 sm:pt-28 lg:px-8 lg:pb-24">
      <div className="pointer-events-none absolute -right-40 top-32 h-96 w-96 max-w-full rounded-full bg-[#315BFF]/[0.07] blur-3xl" />

      <div className="relative mx-auto w-full min-w-0 max-w-5xl">

        {/* Page heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mx-auto mb-8 w-full max-w-3xl text-center sm:mb-12"
        >
          <h1 className="text-3xl font-extrabold leading-[1.12] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
            Bring your realm{' '}
            <span className="text-[#315BFF]">
              into the loop.
            </span>
          </h1>

          <p
            className={`mx-auto mt-4 max-w-xl text-sm leading-7 sm:mt-6 sm:text-base ${mutedClass}`}
          >
            Add a few lines to your Gno realm. When it is approved
            on the chain it joins the loop by itself, and this page
            shows when it is in.
          </p>
        </motion.div>

        {/* Main layout */}
        <div className="grid w-full min-w-0 grid-cols-1 items-start gap-5 sm:gap-7 lg:grid-cols-[0.8fr_1.2fr]">

          {/* Information panel */}
          <aside className="w-full min-w-0 rounded-[24px] bg-[#315BFF] p-5 text-white sm:rounded-[28px] sm:p-7 lg:p-9">
            <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 sm:mb-8 sm:h-12 sm:w-12">
              <Globe2 size={23} />
            </div>

            <h2 className="text-xl font-extrabold leading-tight tracking-[-0.03em] sm:text-2xl">
              Three steps
            </h2>

            <ol className="mt-5 space-y-5 text-sm leading-6 sm:mt-6">
              {[
                [
                  'Enter your realm path',
                  'It can be a realm you have not deployed yet.',
                ],
                [
                  'Add the code and deploy',
                  'Copy the join code into your realm and deploy it.',
                ],
                [
                  'Watch it go live',
                  'The status updates here every 10 seconds.',
                ],
              ].map(([head, body], index) => (
                <li key={head} className="flex min-w-0 gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                    {index + 1}
                  </span>

                  <span className="min-w-0 break-words">
                    <span className="block font-bold">
                      {head}
                    </span>

                    <span className="text-white/85">
                      {body}
                    </span>
                  </span>
                </li>
              ))}
            </ol>

            <p className="mt-7 break-words border-t border-white/25 pt-5 text-xs leading-6 text-white/85 sm:mt-8">
              Running on the {NETWORK.label}. Already deployed and
              cannot change your code? You can still be listed
              by calling <code>Add</code> on the ring from your
              account.
            </p>

            <p className="mt-4 break-words text-xs leading-6 text-white/85">
              {NETWORK.faucetUrl ? (
                <>
                  You need a little testnet GNOT to deploy. Get some at{' '}
                  <a
                    href={NETWORK.faucetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline"
                  >
                    faucet.gno.land
                  </a>{' '}
                  and choose Onyx.
                </>
              ) : (
                'Deploying costs real GNOT: a gas fee, plus a storage deposit of about 1 GNOT for every 10 KB of code.'
              )}
            </p>
          </aside>

          {/* Main content */}
          <section className="w-full min-w-0 space-y-5 sm:space-y-7">

            {/* Realm form */}
            <form
              onSubmit={onSubmit}
              className={cardClass}
            >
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

              <label
                htmlFor="title"
                className={`${labelClass} mt-5 sm:mt-6`}
              >
                Title in the ring{' '}
                <span
                  className={`font-normal ${mutedClass}`}
                >
                  (optional, up to 40 characters)
                </span>
              </label>

              <input
                id="title"
                className={inputClass}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My App"
                maxLength={40}
              />

              <label htmlFor="about" className={`${labelClass} mt-6`}>
                What does your realm do?{' '}
                <span className={`font-normal ${mutedClass}`}>
                  (shown on your member card, up to 160 characters)
                </span>
              </label>
              <textarea
                id="about"
                className={`${inputClass} resize-none`}
                rows={3}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="A short sentence that tells visitors what they will find."
                maxLength={160}
              />

              {error && (
                <p
                  role="alert"
                  className="mt-4 flex min-w-0 items-start gap-2 break-words text-sm font-medium text-red-600 dark:text-red-400"
                >
                  <TriangleAlert
                    size={16}
                    className="mt-0.5 shrink-0"
                  />
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={checking}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#315BFF] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#2748d6] disabled:cursor-not-allowed disabled:opacity-60 sm:mt-7 sm:w-auto"
              >
                {checking ? (
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <Search size={16} />
                )}

                {checking ? 'Checking...' : 'Check my realm'}
              </button>
            </form>

            {/* Status panel */}
            {path && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={cardClass}
                aria-live="polite"
              >
                <StatusPanel
                  path={path}
                  status={status}
                />
              </motion.div>
            )}

            {/* List an already deployed realm from the wallet */}
            {path && !done && (
              <ListWithWallet
                path={path}
                title={title}
                onDone={() => void check(path, true)}
              />
            )}

            {/* Generated code */}
            {path && !done && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={cardClass}
              >
                <div className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-extrabold">
                    Code to add
                  </h3>

                  <button
                    type="button"
                    onClick={copy}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[#315BFF] px-4 py-2 text-xs font-bold text-[#315BFF] transition hover:bg-[#315BFF] hover:text-white dark:border-[#8EA7FF] dark:text-[#8EA7FF]"
                  >
                    {copied ? (
                      <Check size={14} />
                    ) : (
                      <Copy size={14} />
                    )}

                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <p
                  className={`mb-4 break-words text-sm leading-6 ${mutedClass}`}
                >
                  Replace your realm's imports,{' '}
                  <code>Render</code> and constants with these,
                  or merge them with your own code. Keep your
                  own page content and the footer.
                </p>

                <div className="w-full min-w-0 max-w-full overflow-hidden rounded-2xl bg-[#17201A]">
                  <pre className="max-h-96 w-full max-w-full overflow-x-auto overflow-y-auto p-4 text-xs leading-6 text-[#E7F0E4] sm:p-5">
                    <code>{code}</code>
                  </pre>
                </div>
              </motion.div>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}

function StatusPanel({
  path,
  status,
}: {
  path: string
  status: Status | null
}) {
  if (!status) {
    return (
      <p className={`flex items-center gap-3 text-sm ${mutedClass}`}>
        <LoaderCircle
          size={18}
          className="shrink-0 animate-spin"
        />
        Checking the chain…
      </p>
    )
  }

  if (status.deploy === 'live' && status.joined) {
    return (
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-base font-extrabold text-emerald-700 dark:text-emerald-400 sm:text-lg">
          <CheckCircle2
            size={22}
            className="shrink-0"
          />
          You are in the loop
        </p>

        <p className={`mt-2 text-sm ${mutedClass}`}>
          Your realm is live and listed. Next:
        </p>

        <div className="mt-5 flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            to={`/member?path=${encodeURIComponent(path)}`}
            className="inline-flex items-center justify-center rounded-full bg-[#315BFF] px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-[#2748d6]"
          >
            Open your member page
          </Link>

          <a
            href={realmLink(path)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DCCFB9] px-5 py-3 text-center text-sm font-bold dark:border-white/15"
          >
            View on chain <ExternalLink size={14} />
          </a>
        </div>

        <p className={`mt-4 text-xs leading-5 ${mutedClass}`}>
          Next, connect your wallet on your member page and check
          in to show your realm is alive. You can do it once per UTC
          day, and only from the wallet that owns the realm.
        </p>
      </div>
    )
  }

  const message =
    status.deploy === 'absent'
      ? {
          icon: <CircleHelp size={22} />,
          head: 'Nothing deployed at this path yet',
          body: `Add the code below to your realm and deploy it to the ${NETWORK.label}. This page keeps checking.`,
        }
      : status.deploy === 'inert'
        ? {
            icon: (
              <LoaderCircle
                size={22}
                className="animate-spin"
              />
            ),
            head: 'Deployed, waiting for approval',
            body: 'This can take a few minutes. If it takes much longer, check that every import path in your realm exists on the chain.',
          }
        : {
            icon: <TriangleAlert size={22} />,
            head: 'Live, but not in the loop',
            body: 'The realm is approved but is not listed. It may have no join code, or it left. Add the code below and call JoinLoop, or list it by calling Add on the ring from your account.',
          }

  return (
    <div className="min-w-0">
      <p className="flex min-w-0 items-start gap-2 text-base font-extrabold sm:text-lg">
        <span className="mt-0.5 shrink-0">
          {message.icon}
        </span>

        <span className="break-words">
          {message.head}
        </span>
      </p>

      <p className={`mt-2 break-words text-sm leading-6 ${mutedClass}`}>
        {message.body}
      </p>
    </div>
  )
}

export default JoinPage
