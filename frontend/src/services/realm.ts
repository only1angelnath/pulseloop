// Shared helpers for links to the chain and for how a member's kind is shown.

export const NAMESPACE = 'gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop'
export const RING_IMPORT = `${NAMESPACE}/ring/v1`
export const PULSE_PATH = `${NAMESPACE}/pulse/v1`
export const GNOWEB = 'https://onyx.testnets.gno.land'
export const GUESTBOOK_PATH = `${NAMESPACE}/guestbook/v1`
export const FAUCET_URL = 'https://faucet.gno.land'
// How long an owner waits between check-ins. pulse/v1 uses 20 hours; change this when pulse/v2 goes live.
export const CHECKIN_GAP_HOURS = 20

const short = (path: string) => path.replace(/^gno\.land\/r\//, '')

export function realmLink(path: string): string {
  return `${GNOWEB}/r/${short(path)}`
}

// Opens the gnoweb form for one function of the pulse realm, with the realm path filled in.
export function helpLink(func: 'Vouch' | 'CheckIn', path: string): string {
  return `${GNOWEB}/r/${short(PULSE_PATH)}$help&func=${func}&path=${encodeURIComponent(path)}`
}

// Opens the gnoweb form for Sign on the guestbook realm.
export function signLink(): string {
  return `${GNOWEB}/r/${short(GUESTBOOK_PATH)}$help&func=Sign`
}

export function kindLabel(kind: string | null | undefined): string {
  if (kind === 'code') return 'Joined by code'
  if (kind === 'listed') return 'Listed by owner'
  return kind || 'Member'
}

export function shortAddress(address: string): string {
  return address.length > 14 ? `${address.slice(0, 7)}…${address.slice(-5)}` : address
}
