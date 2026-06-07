/**
 * parseFeed.js
 *
 * Takes raw RSS/Atom XML (as a string) and returns a
 * normalised feed object your app can work with directly.
 *
 * Handles:
 *   - RSS 2.0
 *   - Atom 1.0
 *   - RSS 1.0 / RDF
 *   - Missing optional fields
 *   - Messy dates
 *   - HTML entities in titles/descriptions
 */

/* ---------- Helpers ---------- */

/** Strip HTML tags and decode common entities from a string */
function stripHtml(str = '') {
  return str
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g,  '&')
    .replace(/&lt;/g,   '<')
    .replace(/&gt;/g,   '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g,  "'")
    .replace(/&nbsp;/g, ' ')
    .trim()
}

/** Try to parse a date string into a JS timestamp (ms).
 *  Returns null if the date is unreadable. */
function parseDate(str = '') {
  if (!str) return null
  const ms = Date.parse(str)
  return isNaN(ms) ? null : ms
}

/** Pull the text content out of the first matching XML tag */
function getTagText(xml, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i')
  const match = xml.match(re)
  return match ? stripHtml(match[1]) : ''
}

/** Pull a raw (possibly HTML) value — skips the stripHtml step */
function getTagRaw(xml, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i')
  const match = xml.match(re)
  return match ? match[1].trim() : ''
}

/** Pull an attribute value from a self-closing tag, e.g. <link href="…"/> */
function getAttr(xml, tag, attr) {
  const re = new RegExp(`<${tag}[^>]*\\s${attr}=["']([^"']+)["']`, 'i')
  const match = xml.match(re)
  return match ? match[1] : ''
}

/** Generate a stable ID from a string (url or guid) */
function makeId(str = '') {
  // Simple hash — good enough for deduplication
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return `item-${Math.abs(hash)}`
}

/* ---------- Item parsers ---------- */

function parseRssItems(xml, feedId) {
  const itemBlocks = [...xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/gi)]

  return itemBlocks.map(([, block]) => {
    const title       = getTagText(block, 'title')
    const link        = getTagText(block, 'link') || getAttr(block, 'link', 'href')
    const description = getTagRaw(block, 'description') || getTagRaw(block, 'summary')
    const content     = getTagRaw(block, 'content:encoded') || description
    const author      = getTagText(block, 'author') || getTagText(block, 'dc:creator')
    const pubDate     = getTagText(block, 'pubDate') || getTagText(block, 'dc:date')
    const guid        = getTagText(block, 'guid') || link

    return {
      id:          makeId(guid || title),
      feedId,
      title:       title || '(no title)',
      link,
      description: stripHtml(description).slice(0, 300),   // short excerpt
      content,                                               // full HTML (for reader view)
      author,
      publishedAt: parseDate(pubDate),
    }
  })
}

function parseAtomItems(xml, feedId) {
  const entryBlocks = [...xml.matchAll(/<entry[\s>]([\s\S]*?)<\/entry>/gi)]

  return entryBlocks.map(([, block]) => {
    const title       = getTagText(block, 'title')
    // Atom uses <link href="…"/> not text content
    const link        = getAttr(block, 'link', 'href') || getTagText(block, 'link')
    const summary     = getTagRaw(block, 'summary')
    const content     = getTagRaw(block, 'content') || summary
    const author      = getTagText(block, 'name')   // inside <author><name>
    const published   = getTagText(block, 'published') || getTagText(block, 'updated')
    const id          = getTagText(block, 'id') || link

    return {
      id:          makeId(id || title),
      feedId,
      title:       title || '(no title)',
      link,
      description: stripHtml(summary || content).slice(0, 300),
      content,
      author,
      publishedAt: parseDate(published),
    }
  })
}

/* ---------- Feed-level metadata ---------- */

function parseFeedMeta(xml) {
  // Try RSS channel block first, fall back to root-level Atom tags
  const channelMatch = xml.match(/<channel[\s>]([\s\S]*?)<\/channel>/i)
  const block = channelMatch ? channelMatch[1] : xml

  const title       = getTagText(block, 'title')
  const description = getTagText(block, 'description') || getTagText(block, 'subtitle')
  const siteUrl     = getTagText(block, 'link') || getAttr(block, 'link', 'href')
  const language    = getTagText(block, 'language')

  return { title, description, siteUrl, language }
}

/* ---------- Main export ---------- */

/**
 * parseFeed(xml, feedId)
 *
 * @param {string} xml     - Raw XML string from the feed URL
 * @param {string} feedId  - The ID of the feed in your store
 * @returns {{ meta, items }}
 */
export function parseFeed(xml, feedId) {
  const isAtom = /<feed[\s>]/i.test(xml)

  const meta  = parseFeedMeta(xml)
  const items = isAtom
    ? parseAtomItems(xml, feedId)
    : parseRssItems(xml, feedId)

  // Sort newest-first (items with no date go to the end)
  items.sort((a, b) => {
    if (a.publishedAt === null) return 1
    if (b.publishedAt === null) return -1
    return b.publishedAt - a.publishedAt
  })

  return { meta, items }
}
