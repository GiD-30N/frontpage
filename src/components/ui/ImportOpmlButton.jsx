import { useRef, useState } from 'react'
import { useFeedStore } from '../../store/useFeedStore'
import { parseOpml } from '../../lib/parseOpml'
import './ImportOpmlButton.css'

/**
 * Two modes:
 *   1. "Load sample feeds" — loads the bundled sample-feeds.opml from /public
 *   2. File picker — lets the user upload their own .opml file
 */
export default function ImportOpmlButton() {
  const { feeds, addFeed, categories } = useFeedStore()
  const fileRef = useRef(null)

  const [status, setStatus]   = useState('idle')   // idle | loading | done | error
  const [summary, setSummary] = useState('')

  async function importFeeds(opmlText) {
    const parsed = parseOpml(opmlText)
    if (parsed.length === 0) {
      setStatus('error')
      setSummary('No feeds found in that file.')
      return
    }

    const existingUrls = new Set(feeds.map(f => f.url))
    let added = 0, skipped = 0

    parsed.forEach(feed => {
      if (existingUrls.has(feed.url)) {
        skipped++
        return
      }

      // Try to match category name to existing category
      const matchedCat = categories.find(
        c => c.name.toLowerCase() === feed.category.toLowerCase()
      )

      addFeed({
        url:        feed.url,
        title:      feed.title,
        categoryId: matchedCat?.id ?? null,
      })
      added++
    })

    setStatus('done')
    setSummary(`${added} feed${added !== 1 ? 's' : ''} added${skipped > 0 ? `, ${skipped} skipped (already added)` : ''}.`)
  }

  async function handleLoadSamples() {
    setStatus('loading')
    setSummary('')
    try {
      const res  = await fetch('/sample-feeds.json')
      const data = await res.json()

      // sample-feeds.json has a nested structure: { categories: [{ name, feeds: [] }] }
      const existingUrls = new Set(feeds.map(f => f.url))
      let added = 0, skipped = 0

      data.categories.forEach(cat => {
        const matchedCat = categories.find(
          c => c.name.toLowerCase() === cat.name.toLowerCase()
        )

        cat.feeds.forEach(feed => {
          if (existingUrls.has(feed.feedUrl)) { skipped++; return }
          addFeed({
            url:        feed.feedUrl,
            title:      feed.title,
            description: feed.description || '',
            categoryId: matchedCat?.id ?? null,
          })
          added++
        })
      })

      setStatus('done')
      setSummary(`${added} feeds added${skipped > 0 ? `, ${skipped} already existed` : ''}.`)
    } catch (err) {
      setStatus('error')
      setSummary('Could not load sample feeds.')
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setStatus('loading')
    setSummary('')

    const reader = new FileReader()
    reader.onload = (ev) => importFeeds(ev.target.result)
    reader.onerror = () => { setStatus('error'); setSummary('Could not read file.') }
    reader.readAsText(file)

    // Reset input so the same file can be re-imported
    e.target.value = ''
  }

  return (
    <div className="import-opml">
      <div className="import-opml__btns">
        <button
          className="btn btn-secondary btn-sm"
          onClick={handleLoadSamples}
          disabled={status === 'loading'}
        >
          {status === 'loading' ? 'Loading…' : '⚡ Load sample feeds'}
        </button>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => fileRef.current?.click()}
          disabled={status === 'loading'}
          title="Import your own OPML file"
        >
          Import OPML
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".opml,.xml"
          className="import-opml__file-input"
          onChange={handleFileChange}
        />
      </div>

      {summary && (
        <p className={`import-opml__summary import-opml__summary--${status}`}>
          {status === 'done' ? '✓ ' : '✕ '}{summary}
        </p>
      )}
    </div>
  )
}
