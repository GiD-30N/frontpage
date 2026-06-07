import { useFeedStore } from '../../store/useFeedStore'
import FeedItem from './FeedItem'
import './FeedList.css'

export default function FeedList({ activeCategoryId, onMarkAllRead }) {
  const { feeds, items, categories, markAllReadForFeed } = useFeedStore()

  // Work out which items to show based on the active selection
  let visibleItems = []
  let heading = 'All Items'

  if (activeCategoryId === null) {
    // Show everything
    visibleItems = items
    heading = 'All Items'

  } else {
    // Check if it's a category id or a feed id
    const isCategory = categories.some(c => c.id === activeCategoryId)

    if (isCategory) {
      const catFeedIds = feeds
        .filter(f => f.categoryId === activeCategoryId)
        .map(f => f.id)
      visibleItems = items.filter(i => catFeedIds.includes(i.feedId))
      heading = categories.find(c => c.id === activeCategoryId)?.name ?? 'Category'
    } else {
      // It's a feed id
      visibleItems = items.filter(i => i.feedId === activeCategoryId)
      heading = feeds.find(f => f.id === activeCategoryId)?.title ?? 'Feed'
    }
  }

  // Always sort newest first
  const sorted = [...visibleItems].sort((a, b) => {
    if (!a.publishedAt) return 1
    if (!b.publishedAt) return -1
    return b.publishedAt - a.publishedAt
  })

  function handleMarkAllRead() {
    if (activeCategoryId === null) {
      feeds.forEach(f => markAllReadForFeed(f.id))
    } else {
      const isCategory = categories.some(c => c.id === activeCategoryId)
      if (isCategory) {
        feeds
          .filter(f => f.categoryId === activeCategoryId)
          .forEach(f => markAllReadForFeed(f.id))
      } else {
        markAllReadForFeed(activeCategoryId)
      }
    }
  }

  return (
    <div className="feed-list">
      {/* Header */}
      <div className="feed-list__header">
        <div className="feed-list__header-left">
          <h1 className="feed-list__heading">{heading}</h1>
          <span className="feed-list__count">{sorted.length} items</span>
        </div>
        {sorted.length > 0 && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={handleMarkAllRead}
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Items */}
      {sorted.length > 0 ? (
        <div className="feed-list__items">
          {sorted.map(item => (
            <FeedItem key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="feed-list__empty">
          <div className="feed-list__empty-icon">📭</div>
          <h2 className="feed-list__empty-title">Nothing here yet</h2>
          <p className="feed-list__empty-sub">
            {feeds.length === 0
              ? 'Add your first feed using the button in the sidebar.'
              : 'No items found for this selection.'}
          </p>
        </div>
      )}
    </div>
  )
}
