/**
 * feedApi.js
 *
 * All the functions your React components use to talk to
 * the /api/fetch-feed serverless function.
 *
 * Nothing in here touches RSS directly — that all happens
 * server-side. This file is just the browser-side caller.
 */

// In development Vite runs on :5173, the API runs via `vercel dev` on :3000.
// In production they're on the same domain so no prefix needed.
const API_BASE = import.meta.env.DEV
  ? 'http://localhost:3000'
  : ''

/**
 * Fetch and parse a single feed by URL.
 *
 * @param {string} url     - The RSS/Atom feed URL
 * @param {string} feedId  - Your store's ID for this feed
 * @returns {Promise<{ meta, items, fetchedAt }>}
 * @throws  {Error} with a human-readable message on failure
 */
export async function fetchFeed(url, feedId) {
  const endpoint = `${API_BASE}/api/fetch-feed?url=${encodeURIComponent(url)}&feedId=${encodeURIComponent(feedId)}`

  const res = await fetch(endpoint)
  const data = await res.json()

  if (!res.ok || !data.ok) {
    throw new Error(data.error || `Failed to fetch feed (${res.status})`)
  }

  return {
    meta:      data.meta,
    items:     data.items,
    fetchedAt: data.fetchedAt,
  }
}

/**
 * Fetch all feeds in parallel.
 * Returns a results array — each entry is either
 * { feedId, status: 'ok', meta, items, fetchedAt }
 * or
 * { feedId, status: 'error', error: string }
 *
 * Never throws — errors per feed are captured so one broken
 * feed doesn't stop the others from loading.
 *
 * @param {Array<{ id, url }>} feeds
 */
export async function fetchAllFeeds(feeds) {
  const results = await Promise.allSettled(
    feeds.map(feed => fetchFeed(feed.url, feed.id))
  )

  return results.map((result, i) => {
    const feed = feeds[i]
    if (result.status === 'fulfilled') {
      return { feedId: feed.id, status: 'ok', ...result.value }
    } else {
      return { feedId: feed.id, status: 'error', error: result.reason?.message || 'Unknown error' }
    }
  })
}

/**
 * Validate that a URL actually points to an RSS/Atom feed
 * before saving it to the store.
 *
 * @param {string} url
 * @returns {Promise<{ valid: boolean, meta?, error? }>}
 */
export async function validateFeedUrl(url) {
  try {
    const result = await fetchFeed(url, 'validate')
    const hasItems = result.items.length > 0
    const hasTitle = !!result.meta.title

    if (!hasItems && !hasTitle) {
      return { valid: false, error: 'URL loaded but does not appear to be a feed' }
    }

    return { valid: true, meta: result.meta }
  } catch (err) {
    return { valid: false, error: err.message }
  }
}
