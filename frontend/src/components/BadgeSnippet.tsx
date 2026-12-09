import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

import { API_BASE_URL } from '../services/api'

// A README should link the public API, never a local one.
function publicBase() {
  return API_BASE_URL.startsWith('http://localhost')
    ? 'https://pulseloop.duckdns.org'
    : API_BASE_URL
}

function BadgeSnippet({ path }: { path: string }) {
  const [copied, setCopied] = useState(false)
  const badgeUrl = `${publicBase()}/v1/badge.svg?path=${encodeURI(path)}`
  const markdown = `![PulseLoop](${badgeUrl})`

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard access can be blocked; the text stays selectable below.
      setCopied(false)
    }
  }

  return (
    <section className="mt-16 rounded-2xl border border-[#e4d8c5] bg-white/40 p-6 dark:border-white/10 dark:bg-white/[0.03] md:p-8">
      <h2 className="text-xl font-bold">Badge for your README</h2>

      <p className="mt-1 text-sm text-[#77766C] dark:text-[#B8BECA]">
        Shows how many callers this realm had in the last 30 days. Paste it into the README of your own project.
      </p>

      <img
        src={badgeUrl}
        alt="PulseLoop badge for this realm"
        className="mt-5 h-5"
      />

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <code className="block flex-1 select-all break-all rounded-xl border border-[#e4d8c5] bg-white/60 px-4 py-3 text-xs dark:border-white/10 dark:bg-white/[0.04]">
          {markdown}
        </code>

        <button
          type="button"
          onClick={copy}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-[#315BFF] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#2448D8]"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </section>
  )
}

export default BadgeSnippet
