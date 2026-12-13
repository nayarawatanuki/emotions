import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { ApiError } from '../../services/api'
import { loadSession, loadChildSession, type AdultSession, type ChildSession } from './auth-api'

type Session = AdultSession | ChildSession
export type SessionStatus = 'checking' | 'ready' | 'anonymous' | 'locked' | 'error'

function focusedControl() {
  const element = document.activeElement
  return element instanceof HTMLElement && element.matches('button, a[href], input, select, textarea')
    ? element : null
}

function sameIdentity(first: Session, second: Session) {
  return first.user.id === second.user.id && first.user.role === second.user.role
}

function useSession<T extends Session>(mutating: RefObject<boolean>, loader: (signal: AbortSignal) => Promise<T>) {
  const [session, setSession] = useState<T | null>(null)
  const [status, setStatus] = useState<SessionStatus>('checking')
  const [attempt, setAttempt] = useState(0)
  const current = useRef<T | null>(null)
  const locked = useRef(false)
  const request = useRef<AbortController | null>(null)
  const focusBeforeLock = useRef<HTMLElement | null>(null)
  const focusBeforeCheck = useRef<HTMLElement | null>(null)

  const end = useCallback(() => {
    request.current?.abort()
    current.current = null
    locked.current = true
    setSession(null)
    setStatus('anonymous')
  }, [])

  const lock = useCallback(() => {
    request.current?.abort()
    if (!current.current) {
      end()
      return
    }
    if (!locked.current) focusBeforeLock.current = focusedControl() ?? focusBeforeCheck.current
    focusBeforeCheck.current = null
    locked.current = true
    setStatus('locked')
  }, [end])

  const accept = useCallback((next: T) => {
    current.current = next
    setSession(next)
    setStatus('ready')
  }, [])

  function resume(next: Session) {
    const previous = current.current
    if (!locked.current || !previous || !sameIdentity(previous, next)) return false
    locked.current = false
    accept(next as T)
    requestAnimationFrame(() => {
      const target = focusBeforeLock.current
      focusBeforeLock.current = null
      if (target?.isConnected) target.focus()
      if (document.activeElement === document.body)
        document.querySelector<HTMLElement>('main [data-session-focus]')?.focus()
    })
    return true
  }

  const refreshInBackground = useCallback(() => {
    if (locked.current) return
    request.current?.abort()
    setAttempt((value) => value + 1)
  }, [])

  const refresh = useCallback(() => {
    if (locked.current) return
    focusBeforeCheck.current = focusedControl() ?? focusBeforeCheck.current
    setStatus('checking')
    refreshInBackground()
  }, [refreshInBackground])

  useEffect(() => {
    if (status !== 'ready') return
    const target = focusBeforeCheck.current
    focusBeforeCheck.current = null
    if (target?.isConnected && document.activeElement === document.body) target.focus()
  }, [status])

  useEffect(() => {
    if (locked.current) return
    const controller = new AbortController()
    request.current = controller
    loader(controller.signal)
      .then((next) => {
        if (controller.signal.aborted) return
        if (current.current && !sameIdentity(current.current, next)) lock()
        else accept(next)
      })
      .catch((failure) => {
        if (controller.signal.aborted) return
        if (current.current || (failure instanceof ApiError && [401, 403].includes(failure.status))) lock()
        else setStatus('error')
      })
    return () => controller.abort()
  }, [attempt, loader, lock, accept])

  useEffect(() => {
    const focus = () => {
      if (!mutating.current) refresh()
    }
    const visible = () => {
      if (document.visibilityState === 'visible') focus()
    }
    window.addEventListener('focus', focus)
    document.addEventListener('visibilitychange', visible)
    return () => {
      window.removeEventListener('focus', focus)
      document.removeEventListener('visibilitychange', visible)
    }
  }, [mutating, refresh])

  useEffect(() => {
    if (!session) return
    const deadline = Math.min(Date.parse(session.expiresAt), Date.parse(session.idleExpiresAt))
    const timer = setTimeout(lock, Math.max(0, deadline - Date.now()))
    return () => clearTimeout(timer)
  }, [session, lock])

  return { session, status, refresh, refreshInBackground, end, lock, resume }
}

export function useAdultSession(mutating: RefObject<boolean>) {
  return useSession(mutating, loadSession)
}

export function useChildSession(mutating: RefObject<boolean>) {
  return useSession(mutating, loadChildSession)
}
