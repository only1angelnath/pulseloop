import { useState } from 'react'
import { Check, LoaderCircle, TriangleAlert, Wallet } from 'lucide-react'

import { RING_IMPORT } from '../services/realm'
import { explain, ownerOf, shortAddress, useWallet } from '../services/wallet'

type Props = {
  path: string
  title: string
  onDone: () => void
}

const primary =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[#315BFF] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2448D8] disabled:cursor-not-allowed disabled:opacity-50'

// For a realm that is already deployed and cannot change: list it in the ring from the owner's wallet.
function ListWithWallet({ path, title, onDone }: Props) {
  const wallet = useWallet()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  const connected = wallet.status === 'connected'
  const owner = ownerOf(path)
  const mine = connected && wallet.address === owner
  const cleanTitle = (title.trim() || path.split('/').pop() || '').slice(0, 40)

  async function act() {
    setMessage(null)
    setBusy(true)
    try {
      if (!connected) {
        await wallet.connect()
        return
      }
      await wallet.call(RING_IMPORT, 'Add', [path, cleanTitle])
      setMessage({ ok: true, text: 'Listed. This page checks the chain and will show it in a moment.' })
      window.setTimeout(onDone, 4000)
    } catch (e) {
      setMessage({ ok: false, text: explain(e) })
    } finally {
      setBusy(false)
    }
  }

  if (wallet.status === 'unavailable') return null

  return (
    <div className="rounded-[28px] border border-[#DCCFB9] bg-white/50 p-6 dark:border-white/10 dark:bg-white/[0.035] sm:p-9">
      <h3 className="text-lg font-extrabold">Already deployed? List it from your wallet</h3>
      <p className="mt-2 text-sm leading-6 text-[#5F5E54] dark:text-[#B8BECA]">
        If your realm is live and you cannot change its code, you can still be listed in the loop with one
        approval. Listed realms appear in the ring and in their neighbours' links, but show no links of
        their own. The realm must live under your own address, and one address can list up to 3.
      </p>

      {connected && !mine && (
        <p className="mt-4 flex items-start gap-2 text-sm font-medium text-amber-700 dark:text-amber-400">
          <TriangleAlert size={16} className="mt-0.5 shrink-0" />
          This path belongs to another address. Connected as {shortAddress(wallet.address)}; the path must start with{' '}
          gno.land/r/{wallet.address}/
        </p>
      )}

      <div className="mt-5">
        <button type="button" className={primary} onClick={act} disabled={busy || (connected && !mine)}>
          {busy ? <LoaderCircle size={15} className="animate-spin" /> : <Wallet size={15} />}
          {connected ? `List “${cleanTitle}”` : 'Connect wallet to list'}
        </button>
      </div>

      {message && (
        <p
          role="status"
          className={`mt-4 flex items-start gap-2 text-sm font-medium ${
            message.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
          }`}
        >
          {message.ok ? <Check size={16} className="mt-0.5 shrink-0" /> : <TriangleAlert size={16} className="mt-0.5 shrink-0" />}
          {message.text}
        </p>
      )}
    </div>
  )
}

export default ListWithWallet
