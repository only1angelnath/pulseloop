import { NETWORK } from '../services/network'

// A small pill that tells the visitor which network they are on and links to the other web app.
export default function NetworkSwitch() {
  return (
    <a
      href={NETWORK.switchUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${NETWORK.switchLabel} (opens in a new tab)`}
      className="fixed bottom-4 left-4 z-40 inline-flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border border-[#315BFF]/30 bg-white/90 px-4 py-2 text-xs font-semibold text-[#252B25] shadow-lg backdrop-blur transition hover:border-[#315BFF] dark:bg-[#111827]/90 dark:text-white"
    >
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${NETWORK.isTestnet ? 'bg-amber-500' : 'bg-emerald-500'}`}
        aria-hidden="true"
      />
      <span className="truncate">{NETWORK.label}</span>
      <span className="text-[#77766C] dark:text-[#B8BECA]" aria-hidden="true">
        ·
      </span>
      <span className="truncate text-[#315BFF] dark:text-[#8FA6FF]">{NETWORK.switchLabel} ↗</span>
    </a>
  )
}
