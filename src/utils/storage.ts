import type { CurrentUser } from '../types'

const TOKEN_KEY = 'flyAwayToken'
const USER_KEY = 'flyAwayUser'

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function removeStoredToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

export function getStoredUser(): CurrentUser | null {
  const user = localStorage.getItem(USER_KEY)

  if (!user) return null

  try {
    return JSON.parse(user) as CurrentUser
  } catch {
    localStorage.removeItem(USER_KEY)
    return null
  }
}

export function setStoredUser(user: CurrentUser): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function removeStoredUser(): void {
  localStorage.removeItem(USER_KEY)
}

export function getBookingStorageKey(user?: CurrentUser | null): string {
  return `flyAwayBookingIds:${user?.username ?? 'anonymous'}`
}

export function getBookedFlightStorageKey(user?: CurrentUser | null): string {
  return `flyAwayBookedFlightIds:${user?.username ?? 'anonymous'}`
}

export function getStoredBookingIds(user?: CurrentUser | null): number[] {
  const rawIds = localStorage.getItem(getBookingStorageKey(user))

  if (!rawIds) return []

  try {
    const parsed = JSON.parse(rawIds)
    return Array.isArray(parsed) ? parsed.filter(Number.isFinite) : []
  } catch {
    return []
  }
}

export function addStoredBookingId(id: number, user?: CurrentUser | null): void {
  const ids = getStoredBookingIds(user)
  const nextIds = Array.from(new Set([...ids, id]))
  localStorage.setItem(getBookingStorageKey(user), JSON.stringify(nextIds))
}

export function getStoredBookedFlightIds(user?: CurrentUser | null): number[] {
  const rawIds = localStorage.getItem(getBookedFlightStorageKey(user))

  if (!rawIds) return []

  try {
    const parsed = JSON.parse(rawIds)
    return Array.isArray(parsed) ? parsed.filter(Number.isFinite) : []
  } catch {
    return []
  }
}

export function addStoredBookedFlightId(id: number, user?: CurrentUser | null): void {
  const ids = getStoredBookedFlightIds(user)
  const nextIds = Array.from(new Set([...ids, id]))
  localStorage.setItem(getBookedFlightStorageKey(user), JSON.stringify(nextIds))
}
