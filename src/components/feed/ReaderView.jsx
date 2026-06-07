import { useFeedStore } from '../../store/useFeedStore'
import './ReaderView.css'

function timeAgo(timestamp) {
  if (!timestamp) return ''
  const seconds = Math.floor((Date.now() - timestamp) / 1000)
  if (seconds < 60)    return 'just now'
  if (seconds < 3600)  return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return new Date(timestamp).toLocaleDateString(undefined, {
    year: 'numeric', month: 'long', day: 'numeric'
  })
}

export default function ReaderView({ item, onClose }) {
  const { feeds, toggleBookmark, isBookmarked, markRead } = useFeedStore()

  const feed       = feeds.find(f => f.id === item.feedId)
  const bookmarked = isBookmarked(item.id)

  // Mark read when opened
  useFeedStore.getState().markRead(item.id)

  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div className="reader-overlay" onClick={handleOverlayClick}>
      <div className="reader">

        {/* Header */}
        <div className="reader__header">
          <div className="reader__header-left">
            {feed?.favicon
              ? <img src={feed.favicon} alt="" width="16" height="16" className="reader__favicon" />
              : <span className="reader__favicon-fallback">{feed?.title?.[0] ?? '?'}</span>
            }
            <span className="reader__source">{feed?.title ?? 'Unknown source'}</span>
          </div>
          <div className="reader__header-right">
            <button
              className={`btn btn-ghost btn-sm ${bookmarked ? 'reader__btn--active' : ''}`}
              onClick={() => toggleBookmark(item.id)}
              title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
            >
              {bookmarked ? '🔖 Saved' : '🏷️ Save'}
            </button>
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm"
            >
              Open original ↗
            </a>
            <button
              className="btn btn-ghost btn-sm"
              onClick={onClose}
              aria-label="Close reader"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Article */}
        <article className="reader__article">
          <h1 className="reader__title">{item.title}</h1>

          <div className="reader__meta">
            {item.author && <span>{item.author}</span>}
            {item.author && item.publishedAt && <span>·</span>}
            {item.publishedAt && <span>{timeAgo(item.publishedAt)}</span>}
          </div>

          {/* Full HTML content if available, else the excerpt */}
          {item.content
            ? (
              <div
                className="reader__content"
                dangerouslySetInnerHTML={{ __html: item.content }}
              />
            ) : (
              <div className="reader__content">
                <p>{item.description}</p>
                <p className="reader__no-content">
                  Full article content is not available in this feed.{' '}
                  <a href={item.link} target="_blank" rel="noopener noreferrer">
                    Read on the original site ↗
                  </a>
                </p>
              </div>
            )
          }
        </article>

      </div>
    </div>
  )
}
