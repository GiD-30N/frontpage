/**
 * parseOpml.js
 *
 * Parses an OPML file (as a string) into an array of feed objects.
 * Handles nested outlines (categories) and flat outlines.
 */

function getAttr(str, attr) {
  const re = new RegExp(`${attr}=["']([^"']+)["']`, 'i')
  const match = str.match(re)
  return match ? match[1] : ''
}

export function parseOpml(xml) {
  const feeds = []

  // Match all <outline> tags that have an xmlUrl (those are feeds, not folders)
  const outlineRe = /<outline([^>]+)>/gi
  let match

  while ((match = outlineRe.exec(xml)) !== null) {
    const attrs  = match[1]
    const xmlUrl = getAttr(attrs, 'xmlUrl')
    if (!xmlUrl) continue   // folder / category outline, not a feed

    const title    = getAttr(attrs, 'title') || getAttr(attrs, 'text') || xmlUrl
    const htmlUrl  = getAttr(attrs, 'htmlUrl')
    const category = getAttr(attrs, 'category') || ''

    feeds.push({ title, url: xmlUrl, htmlUrl, category })
  }

  return feeds
}
