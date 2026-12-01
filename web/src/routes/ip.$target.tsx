import { createFileRoute } from '@tanstack/react-router'
import { decodeTarget } from '@/lib/lookupTarget'
import { LookupView } from '@/components/LookupView'
import { canonicalLink, jsonLdScript, seoMeta, softwareApplicationJsonLd } from '@/lib/seo'

export const Route = createFileRoute('/ip/$target')({
  head: ({ params }) => {
    const target = decodeTarget(params.target)
    const path = `/ip/${encodeURIComponent(target)}`
    return {
      meta: seoMeta({
        title: `${target} IP 归属地查询`,
        description: `查询 ${target} 的 IP 归属地、ASN、运营商、经纬度、时区和地图位置，支持 IPv4 与 IPv6。`,
        keywords: ['IP归属地查询', 'IPv4查询', 'IPv6查询', target],
      }) as never,
      links: [canonicalLink(path)],
      scripts: [jsonLdScript(softwareApplicationJsonLd(path))],
    }
  },
  component: IPLookup,
})

function IPLookup() {
  const { target } = Route.useParams()
  return <LookupView search={{ q: decodeTarget(target) }} />
}
