/**
 * api/fetch-feed.js
 *
 * Vercel serverless function.
 * The browser calls:  GET /api/fetch-feed?url=https://example.com/feed.xml
 * This function fetches the XML server-side (no CORS issue),
 * parses it, and returns clean JSON.
 */

import { parseFeed } from '../src/lib/parseFeed.js'

const TIMEOUT_MS = 10_000   // 10 seconds — don't hang forever on a slow feed

export default async function handler(req, res) {
  // -- CORS headers so the browser accepts the response --
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')

  // Preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // -- Validate the URL param --
  const { url, feedId = 'unknown' } = req.query

  if (!url) {
    return res.status(400).json({ error: 'Missing ?url= parameter' })
  }

  let parsedUrl
  try {
    parsedUrl = new URL(url)
  } catch {
    return res.status(400).json({ error: 'Invalid URL' })
  }

  // Only allow http/https — block file://, ftp://, etc.
  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    return res.status(400).json({ error: 'URL must use http or https' })
  }

  // -- Fetch the feed with a timeout --
  let response
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

    response = await fetch(url, {
      signal: controller.signal,
      headers: {
        // Politely identify ourselves to feed servers
        'User-Agent': 'Frontpage-RSS-Reader/1.0',
        'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
      },
      redirect: 'follow',   // follow 301/302 redirects automatically
    })

    clearTimeout(timer)
  } catch (err) {
    if (err.name === 'AbortError') {
      return res.status(504).json({ error: 'Feed request timed out after 10 seconds' })
    }
    return res.status(502).json({ error: `Could not reach feed: ${err.message}` })
  }

  if (!response.ok) {
    return res.status(502).json({
      error: `Feed server responded with ${response.status} ${response.statusText}`
    })
  }

  // -- Read the body --
  let xml
  try {
    xml = await response.text()
  } catch (err) {
    return res.status(502).json({ error: 'Failed to read feed response' })
  }

  // Basic sanity check — does it look like XML?
  if (!xml.includes('<')) {
    return res.status(422).json({ error: 'Response does not appear to be a valid feed' })
  }

  // -- Parse --
  let parsed
  try {
    parsed = parseFeed(xml, feedId)
  } catch (err) {
    return res.status(422).json({ error: `Feed parsing failed: ${err.message}` })
  }

  // -- Return --
  // Cache for 5 minutes on Vercel's CDN edge
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=60')

  return res.status(200).json({
    ok: true,
    feedId,
    meta: parsed.meta,
    items: parsed.items,
    fetchedAt: Date.now(),
  })
}
