export function takeActivationToken(
  location: Pick<Location, 'pathname' | 'search' | 'hash'>,
  history: Pick<History, 'replaceState' | 'state'>
): string | null {
  if (location.pathname !== '/activate-account') return null
  const fragment = location.hash
  history.replaceState(history.state, '', location.pathname + location.search)
  if (!/^#token=[A-Za-z0-9_-]{43}$/.test(fragment)) return null
  const token = fragment.slice(7)
  return /^[AEIMQUYcgkosw048]$/.test(token.at(-1) ?? '') ? token : null
}

export function reloadOnActivationLink(target: Pick<Window, 'addEventListener' | 'location'>) {
  target.addEventListener('hashchange', () => {
    const { pathname, hash } = target.location
    if (pathname === '/activate-account' && hash.startsWith('#token=')) target.location.reload()
  })
}
