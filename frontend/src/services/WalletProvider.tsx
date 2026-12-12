import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import {
  CHAIN_ID,
  REMEMBER_KEY,
  RPC_URL,
  SITE_NAME,
  WalletContext,
  WalletError,
  asFailure,
  ensureNetwork,
  readAccount,
  toFailure,
  type AdenaResult,
  type WalletStatus,
  type WalletValue,
} from './wallet'

export function WalletProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<WalletStatus>('disconnected')
  const [address, setAddress] = useState('')
  const [balance, setBalance] = useState<number | null>(null)

  const apply = useCallback((a: { address: string; balance: number | null }) => {
    setAddress(a.address)
    setBalance(a.balance)
    setStatus(a.address ? 'connected' : 'disconnected')
  }, [])

  // The extension injects itself a moment after the page loads, so look again.
  useEffect(() => {
    let tries = 0
    const timer = window.setInterval(() => {
      tries += 1
      if (window.adena || tries > 10) {
        window.clearInterval(timer)
        if (!window.adena) setStatus((s) => (s === 'disconnected' ? 'unavailable' : s))
      }
    }, 300)
    return () => window.clearInterval(timer)
  }, [])

  // Reconnect quietly if the visitor connected before.
  useEffect(() => {
    let cancelled = false
    async function restore() {
      try {
        if (localStorage.getItem(REMEMBER_KEY) !== '1') return
      } catch {
        return
      }
      for (let i = 0; i < 10 && !window.adena; i += 1) {
        await new Promise((r) => setTimeout(r, 300))
      }
      const adena = window.adena
      if (!adena || cancelled) return
      try {
        const account = await readAccount(adena)
        if (!cancelled && account.chainId === CHAIN_ID) apply(account)
      } catch {
        /* stays disconnected */
      }
    }
    void restore()
    return () => {
      cancelled = true
    }
  }, [apply])

  const connect = useCallback(async () => {
    const adena = window.adena
    if (!adena) throw new WalletError('NOT_INSTALLED', 'Adena is not installed in this browser.')
    setStatus('connecting')
    try {
      try {
        await adena.AddEstablish(SITE_NAME)
      } catch (e) {
        if (asFailure(e).type !== 'ALREADY_CONNECTED') throw toFailure(e)
      }
      let account = await readAccount(adena)
      if (account.chainId !== CHAIN_ID) {
        await ensureNetwork(adena)
        account = await readAccount(adena)
      }
      apply(account)
      try {
        localStorage.setItem(REMEMBER_KEY, '1')
      } catch {
        /* private mode: fine */
      }
    } catch (e) {
      setStatus('disconnected')
      throw e instanceof WalletError ? e : toFailure(e)
    }
  }, [apply])

  const refresh = useCallback(async () => {
    const adena = window.adena
    if (!adena || status !== 'connected') return
    try {
      apply(await readAccount(adena))
    } catch {
      /* keep what we have */
    }
  }, [apply, status])

  // Look again when the visitor comes back to the tab, e.g. after funding the account.
  useEffect(() => {
    const onFocus = () => void refresh()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [refresh])

  const forget = useCallback(() => {
    try {
      localStorage.removeItem(REMEMBER_KEY)
    } catch {
      /* ignore */
    }
    setAddress('')
    setBalance(null)
    setStatus(window.adena ? 'disconnected' : 'unavailable')
  }, [])

  const call = useCallback(
    async (pkgPath: string, func: string, args: string[]) => {
      const adena = window.adena
      if (!adena) throw new WalletError('NOT_INSTALLED', 'Adena is not installed in this browser.')
      // Use whichever account is selected in Adena right now.
      const account = await readAccount(adena)
      if (account.chainId !== CHAIN_ID) await ensureNetwork(adena)
      if (account.address !== address) apply(account)

      let res: AdenaResult
      try {
        res = await adena.DoContract({
          messages: [
            {
              type: '/vm.m_call',
              value: { caller: account.address, send: '', pkg_path: pkgPath, func, args },
            },
          ],
          networkInfo: { chainId: CHAIN_ID, rpcUrl: RPC_URL },
        })
      } catch (e) {
        throw toFailure(e)
      }
      if (res.status === 'failure' || (typeof res.code === 'number' && res.code !== 0)) throw toFailure(res)
      const hash = typeof res.data?.hash === 'string' ? res.data.hash : ''
      void refresh()
      return { hash }
    },
    [address, apply, refresh]
  )

  const value = useMemo<WalletValue>(
    () => ({ status, address, balance, connect, forget, refresh, call }),
    [status, address, balance, connect, forget, refresh, call]
  )

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}
