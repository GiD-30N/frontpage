import { useState } from 'react'
import { useFeedStore } from '../../store/useFeedStore'
import ReaderView from './ReaderView'
import './FeedItem.css'

function timeAgo(timestamp) {
  if (!timestamp) return ''
  const seconds = Math.floor((Date.now() - timestamp) / 1000)
  if (seconds < 60)   return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export default function FeedItem({ item }) {
  const { feeds, readItems, markRead, toggleBookmark, isBookmarked } = useFeedStore()

  const [readerOpen, setReaderOpen] = useState(false)

  const feed = feeds.find(f => f.id === item.feedId)
  const isRead = readItems.includes(item.id)
  const bookmarked = isBookmarked(item.id)

  function handleClick() {
    markRead(item.id)
    setReaderOpen(true)
  }

  function handleBookmark(e) {
    e.stopPropagation()
    toggleBookmark(item.id)
  }

  function handleMarkRead(e) {
    e.stopPropagation()
    markRead(item.id)
  }

  return (
    <article
      className={`feed-item ${isRead ? 'feed-item--read' : ''}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && handleClick()}
      aria-label={`${item.title} — ${feed?.title ?? 'Unknown source'}`}
    >
      {/* Unread indicator dot */}
      {!isRead && <span className="feed-item__unread-dot" aria-label="Unread" />}

      <div className="feed-item__body">
        {/* Source line */}
        <div className="feed-item__source">
          {feed?.favicon
            ? <img src={feed.favicon} alt="" width="12" height="12" className="feed-item__favicon" />
            : <span className="feed-item__favicon-fallback">{feed?.title?.[0] ?? '?'}</span>
          }
          <span className="feed-item__feed-name">{feed?.title ?? 'Unknown'}</span>
          <span className="feed-item__sep">·</span>
          <span className="feed-item__time">{timeAgo(item.publishedAt)}</span>
        </div>

        {/* Title */}
        <h2 className="feed-item__title">{item.title}</h2>

        {/* Excerpt */}
        {item.description && (
          <p className="feed-item__desc">{item.description}</p>
        )}
      </div>

      {/* Actions */}
      <div className="feed-item__actions" onClick={e => e.stopPropagation()}>
        <button
          className={`feed-item__action-btn ${bookmarked ? 'feed-item__action-btn--active' : ''}`}
          onClick={handleBookmark}
          aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark'}
          title={bookmarked ? 'Remove bookmark' : 'Bookmark'}
        >
          {bookmarked ? '🔖' : '🏷️'}
        </button>
        {!isRead && (
          <button
            className="feed-item__action-btn"
            onClick={handleMarkRead}
            aria-label="Mark as read"
            title="Mark as read"
          >
            ✓
          </button>
        )}
      </div>

      {readerOpen && (
        <ReaderView item={item} onClose={() => setReaderOpen(false)} />
      )}
    </article>
  )
}
