const ITUNES_SEARCH_URL = 'https://itunes.apple.com/search'
const APPLE_SPAIN_CHART_URL = 'https://rss.marketingtools.apple.com/api/v2/es/music/most-played/100/songs.json'

function response(body: unknown, status: number, cacheControl = 'no-store') {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': cacheControl },
  })
}

function integerParam(value: string | null, fallback: number, minimum: number, maximum: number) {
  const parsed = Number(value)
  if (!Number.isInteger(parsed)) return fallback
  return Math.min(Math.max(parsed, minimum), maximum)
}

export default {
  async fetch(request: Request) {
    if (request.method !== 'GET') {
      return response({ error: 'Method not allowed' }, 405)
    }

    const incoming = new URL(request.url)
    const source = incoming.searchParams.get('source')
    const upstream = new URL(source === 'chart' ? APPLE_SPAIN_CHART_URL : ITUNES_SEARCH_URL)

    if (source === 'chart') {
      // The chart changes slowly; cache it at the edge and protect Apple's feed.
      return proxy(upstream, 'public, s-maxage=300, stale-while-revalidate=3600')
    }

    const term = incoming.searchParams.get('term')?.trim()
    if (!term || term.length > 200) {
      return response({ error: 'A valid search term is required.' }, 400)
    }

    upstream.searchParams.set('term', term)
    upstream.searchParams.set('media', 'music')
    upstream.searchParams.set('entity', 'song')
    upstream.searchParams.set('limit', String(integerParam(incoming.searchParams.get('limit'), 5, 1, 50)))

    const country = incoming.searchParams.get('country')
    if (country === 'ES' || country === 'US') upstream.searchParams.set('country', country)

    return proxy(upstream, 'public, s-maxage=120, stale-while-revalidate=600')
  },
}

async function proxy(upstream: URL, cacheControl: string) {
  try {
    const upstreamResponse = await fetch(upstream, {
      headers: { Accept: 'application/json' },
    })
    const body = await upstreamResponse.text()

    if (!upstreamResponse.ok) {
      console.error(`[itunes-proxy] Apple Music responded with ${upstreamResponse.status}.`)
      return response(
        { error: 'Apple Music is temporarily unavailable.' },
        upstreamResponse.status === 429 ? 429 : 502,
      )
    }

    try {
      JSON.parse(body)
    } catch {
      console.error('[itunes-proxy] Apple Music returned an unreadable response.')
      return response({ error: 'Apple Music returned an unreadable response.' }, 502)
    }

    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': cacheControl,
      },
    })
  } catch {
    console.error('[itunes-proxy] Apple Music request failed.')
    return response({ error: 'Apple Music request failed.' }, 502)
  }
}
