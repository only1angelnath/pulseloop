import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

import { API_BASE_URL } from '../services/api'

const PRODUCTION_API = 'https://pulseloop.duckdns.org'
const PRODUCTION_SITE = 'https://pulseloop-lit.vercel.app'

type Style = 'flat' | 'card'
type Format = 'html' | 'markdown'

// A snippet pasted into someone else's page must never point at a local address.
function publicApi() {
  return API_BASE_URL.startsWith('http://localhost') ? PRODUCTION_API : API_BASE_URL
}

function publicSite() {
  return window.location.origin.startsWith('http://localhost')
    ? PRODUCTION_SITE
    : window.location.origin
}

function BadgeSnippet({ path, title }: { path: string; title: string }) {
  const [style, setStyle] = useState<Style>('flat')
  const [format, setFormat] = useState<Format>('html')
  const [copied, setCopied] = useState(false)

  const badgeUrl = `${publicApi()}/v1/badge.svg?path=${encodeURI(path)}${
    style === 'card' ? '&style=card' : ''
  }`
  const pageUrl = `${publicSite()}/member?path=${encodeURIComponent(path)}`
  const alt = `PulseLoop level badge for ${title}`

  const snippet =
    format === 'html'
      ? `<a href="${pageUrl}"><img src="${badgeUrl.replace('&', '&amp;')}" alt="${alt}"></a>`
      : `[![${alt}](${badgeUrl})](${pageUrl})`

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard access can be blocked; the text stays selectable below.
      setCopied(false)
    }
  }

  const tab = (active: boolean) =>
    `rounded-full px-4 py-2 text-xs font-bold transition-colors ${
      active
        ? 'bg-[#315BFF] text-white'
        : 'bg-[#315BFF]/10 text-[#315BFF] hover:bg-[#315BFF]/20 dark:bg-[#8EA7FF]/10 dark:text-[#8EA7FF]'
    }`

  return (
    <section className="mt-16 rounded-2xl border border-[#e4d8c5] bg-white/40 p-6 dark:border-white/10 dark:bg-white/[0.03] md:p-8">
      <h2 className="text-xl font-bold">Show your level on your own site</h2>

      <p className="mt-1 text-sm text-[#77766C] dark:text-[#B8BECA]">
        The badge is a plain image that updates by itself. Paste the HTML into your website, or the Markdown into a README. It links back to this page.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" onClick={() => setStyle('flat')} className={tab(style === 'flat')}>
          Small
        </button>
        <button type="button" onClick={() => setStyle('card')} className={tab(style === 'card')}>
          Card
        </button>
      </div>

      <div className="mt-5 flex min-h-[90px] items-center rounded-xl border border-[#e4d8c5] bg-white/60 p-5 dark:border-white/10 dark:bg-white/[0.04]">
        <img src={badgeUrl} alt={alt} className={style === 'card' ? 'h-[84px]' : 'h-[22px]'} />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" onClick={() => setFormat('html')} className={tab(format === 'html')}>
          HTML
        </button>
        <button type="button" onClick={() => setFormat('markdown')} className={tab(format === 'markdown')}>
          Markdown
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start">
        <code className="block flex-1 select-all break-all rounded-xl border border-[#e4d8c5] bg-white/60 px-4 py-3 text-xs dark:border-white/10 dark:bg-white/[0.04]">
          {snippet}
        </code>

        <button
          type="button"
          onClick={copy}
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#315BFF] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#2448D8]"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </section>
  )
}

export default BadgeSnippet
