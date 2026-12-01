export type QueryInputType = 'ipv4' | 'ipv6' | 'domain'

export function detectQueryInputType(value: string): QueryInputType | null {
  const normalized = value.trim()
  if (!normalized) return null

  const ipv4Parts = normalized.split('.')
  if (ipv4Parts.length === 4 && ipv4Parts.every((part) => /^\d{1,3}$/.test(part))) {
    return 'ipv4'
  }

  if (/^[0-9a-f:.]+$/i.test(normalized) && normalized.includes(':')) {
    return 'ipv6'
  }

  if (
    normalized.includes('.') &&
    /[a-z]/i.test(normalized) &&
    normalized.length <= 253 &&
    /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+\.?$/i.test(normalized)
  ) {
    return 'domain'
  }

  return null
}

export function queryRoute(value: string, type: QueryInputType | null) {
  const normalized = value.trim().replace(/\.$/, '')
  if (!normalized) return '/'
  if (type === 'domain') return `/domain/${encodeURIComponent(normalized.toLowerCase())}`
  return `/ip/${encodeURIComponent(normalized)}`
}

export function decodeTarget(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
