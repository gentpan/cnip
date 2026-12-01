import { QueryClient, queryOptions } from '@tanstack/react-query'
import { fetchCurrentIp, fetchLookup, type DNSResolverId } from './api'
import { detectQueryInputType } from './lookupTarget'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

export const currentIpOptions = queryOptions({
  queryKey: ['current-ip'],
  queryFn: fetchCurrentIp,
})

export function lookupOptions(query: string, dnsResolver: DNSResolverId = 'cloudflare') {
  const target = query.trim()
  const type = detectQueryInputType(target)
  const resolver = type === 'ipv4' || type === 'ipv6' ? undefined : dnsResolver
  return queryOptions({
    queryKey: resolver ? ['lookup', target, resolver] : ['lookup', target],
    queryFn: ({ signal }) => fetchLookup(target, resolver, signal),
    enabled: Boolean(target),
  })
}
