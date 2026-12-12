// Wallet layer: connects the Adena browser extension and sends realm calls from it,
// so people can act without leaving PulseLoop. Docs: https://docs.adena.app/integrations
import { createContext, useContext } from 'react'

import { NETWORK } from './network'

export const CHAIN_ID = NETWORK.chainId
export const RPC_URL = NETWORK.rpcUrl
export const CHAIN_NAME = NETWORK.chainName
export const SITE_NAME = 'PulseLoop'
export const REMEMBER_KEY = 'pulseloop-wallet'

export type AdenaResult = {
  code?: number
  status?: string
  type?: string
  message?: string
  data?: Record<string, unknown>
}

export type AdenaApi = {
  AddEstablish: (name: string) => Promise<AdenaResult>
  GetAccount: () => Promise<AdenaResult>
  AddNetwork: (network: { chainId: string; chainName: string; rpcUrl: string }) => Promise<AdenaResult>
  SwitchNetwork: (chainId: string) => Promise<AdenaResult>
  DoContract: (params: Record<string, unknown>) => Promise<AdenaResult>
}

declare global {
  interface Window {
    adena?: AdenaApi
  }
}

export class WalletError extends Error {
  type: string

  constructor(type: string, message: string) {
    super(message)
    this.type = type
  }
}

export type WalletStatus = 'unavailable' | 'disconnected' | 'connecting' | 'connected'

export type WalletValue = {
  status: WalletStatus
  address: string
  balance: number | null // in GNOT
  connect: () => Promise<void>
  forget: () => void
  refresh: () => Promise<void>
  call: (pkgPath: string, func: string, args: string[]) => Promise<{ hash: string }>
}

export const WalletContext = createContext<WalletValue | null>(null)

// Adena can answer with a failure object or throw one. Both end up here.
export function asFailure(value: unknown): { type: string; message: string; data?: Record<string, unknown> } {
  const v = (value ?? {}) as AdenaResult
  return {
    type: typeof v.type === 'string' ? v.type : 'UNEXPECTED_ERROR',
    message: typeof v.message === 'string' ? v.message : 'Something went wrong in the wallet.',
    data: v.data,
  }
}

function chainText(data?: Record<string, unknown>): string {
  const raw = data?.error ?? data?.log
  const text =
    typeof raw === 'string'
      ? raw
      : raw && typeof (raw as { message?: unknown }).message === 'string'
        ? ((raw as { message: string }).message)
        : ''
  if (!text) return ''
  const panic = text.match(/(?:panic|abort):?\s*([^\n]+)/i)
  return (panic ? panic[1] : text).trim().slice(0, 200)
}

// A short sentence a visitor can act on.
export function explain(error: unknown): string {
  if (error instanceof WalletError) {
    switch (error.type) {
      case 'NOT_INSTALLED':
        return 'Adena is not installed in this browser.'
      case 'TRANSACTION_REJECTED':
      case 'CONNECTION_REJECTED':
      case 'SWITCH_NETWORK_REJECTED':
      case 'ADD_NETWORK_REJECTED':
        return 'You cancelled the request in Adena.'
      case 'WALLET_LOCKED':
        return 'Adena is locked. Unlock it and try again.'
      case 'UNRESOLVED_TRANSACTION_EXISTS':
        return 'Finish the pending request in Adena first, then try again.'
      case 'ACCOUNT_MISMATCH':
      case 'NOT_CONNECTED':
        return 'Your Adena account changed. Connect again.'
      case 'NO_ACCOUNT':
        return 'Adena has no account yet. Create or import one first.'
      default:
        return error.message
    }
  }
  return 'Something went wrong. Please try again.'
}

export function toFailure(value: unknown): WalletError {
  const f = asFailure(value)
  const detail = f.type === 'TRANSACTION_FAILED' ? chainText(f.data) : ''
  return new WalletError(f.type, detail ? `The chain refused it: ${detail}` : f.message)
}

function parseBalance(coins: unknown): number | null {
  if (typeof coins !== 'string') return null
  const match = coins.split(',').map((c) => c.trim()).find((c) => c.endsWith('ugnot'))
  if (!match) return 0
  const amount = Number(match.replace('ugnot', ''))
  return Number.isFinite(amount) ? amount / 1_000_000 : null
}

export async function ensureNetwork(adena: AdenaApi) {
  try {
    await adena.AddNetwork({ chainId: CHAIN_ID, chainName: CHAIN_NAME, rpcUrl: RPC_URL })
  } catch (e) {
    if (asFailure(e).type !== 'NETWORK_ALREADY_EXISTS') throw toFailure(e)
  }
  try {
    await adena.SwitchNetwork(CHAIN_ID)
  } catch (e) {
    if (asFailure(e).type !== 'REDUNDANT_CHANGE_REQUEST') throw toFailure(e)
  }
}

export async function readAccount(adena: AdenaApi) {
  const res = await adena.GetAccount().catch((e: unknown) => {
    throw toFailure(e)
  })
  if (res.status === 'failure') throw toFailure(res)
  const data = (res.data ?? {}) as Record<string, unknown>
  return {
    address: typeof data.address === 'string' ? data.address : '',
    balance: parseBalance(data.coins),
    chainId: typeof data.chainId === 'string' ? data.chainId : '',
  }
}

export function useWallet(): WalletValue {
  const ctx = useContext(WalletContext)
  if (!ctx) throw new Error('useWallet must be used inside WalletProvider')
  return ctx
}

export const ADENA_URL = 'https://www.adena.app'
export const shortAddress = (a: string) => (a.length > 14 ? `${a.slice(0, 7)}…${a.slice(-5)}` : a)
export const ownerOf = (path: string) => path.match(/^gno\.land\/r\/(g1[a-z0-9]+)\//)?.[1] ?? ''
