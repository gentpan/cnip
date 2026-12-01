import { createFileRoute } from '@tanstack/react-router'
import { decodeTarget } from '@/lib/lookupTarget'
import { LookupView } from '@/components/LookupView'
import { canonicalLink, jsonLdScript, seoMeta, softwareApplicationJsonLd } from '@/lib/seo'

export const Route = createFileRoute('/domain/$target')({
  head: ({ params }) => {
    const target = decodeTarget(params.target)
    const path = `/domain/${encodeURIComponent(target)}`
    return {
      meta: seoMeta({
        title: `${target} 域名解析与 IP 归属地查询`,
        description: `查询 ${target} 的 DNS 解析结果、IP 归属地、ASN、运营商、经纬度、时区和地图位置。`,
        keywords: ['域名解析查询', 'DNS查询', 'IP归属地查询', target],
      }) as never,
      links: [canonicalLink(path)],
      scripts: [jsonLdScript(softwareApplicationJsonLd(path))],
    }
  },
  component: DomainLookup,
})

function DomainLookup() {
  const { target } = Route.useParams()
  return <LookupView search={{ q: decodeTarget(target) }} />
}
