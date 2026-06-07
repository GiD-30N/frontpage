import { useFeedStore } from '../../store/useFeedStore'
import './Sidebar.css'

export default function Sidebar({ activeCategoryId, onSelectCategory, onAddFeed, onManageFeeds }) {
  const { feeds, categories, items, readItems } = useFeedStore()

  function getUnreadCount(feedIds) {
    const feedItemIds = items
      .filter(i => feedIds.includes(i.feedId))
      .map(i => i.id)
    return feedItemIds.filter(id => !readItems.includes(id)).length
  }

  const totalUnread = getUnreadCount(feeds.map(f => f.id))

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar__brand">
        <span className="sidebar__logo">F</span>
        <span className="sidebar__name">Frontpage</span>
      </div>

      {/* Add Feed button */}
      <button className="btn btn-primary sidebar__add-btn" onClick={onAddFeed}>
        + Add Feed
      </button>

      {/* All Items */}
      <nav className="sidebar__nav">
        <button
          className={`sidebar__nav-item ${activeCategoryId === null ? 'active' : ''}`}
          onClick={() => onSelectCategory(null)}
        >
          <span className="sidebar__nav-label">All Items</span>
          {totalUnread > 0 && (
            <span className="sidebar__badge">{totalUnread}</span>
          )}
        </button>

        {/* Categories */}
        {categories.length > 0 && (
          <div className="sidebar__section">
            <p className="sidebar__section-label">Categories</p>
            {categories.map(cat => {
              const catFeeds = feeds.filter(f => f.categoryId === cat.id).map(f => f.id)
              const unread = getUnreadCount(catFeeds)
              return (
                <button
                  key={cat.id}
                  className={`sidebar__nav-item ${activeCategoryId === cat.id ? 'active' : ''}`}
                  onClick={() => onSelectCategory(cat.id)}
                >
                  <span className="sidebar__nav-label">{cat.name}</span>
                  {unread > 0 && (
                    <span className="sidebar__badge">{unread}</span>
                  )}
                </button>
              )
            })}
          </div>
        )}

        {/* Feeds */}
        {feeds.length > 0 && (
          <div className="sidebar__section">
            <p className="sidebar__section-label">Feeds</p>
            {feeds.map(feed => {
              const unread = getUnreadCount([feed.id])
              return (
                <button
                  key={feed.id}
                  className={`sidebar__nav-item sidebar__nav-item--feed ${activeCategoryId === feed.id ? 'active' : ''}`}
                  onClick={() => onSelectCategory(feed.id)}
                >
                  <span className="sidebar__favicon">
                    {feed.favicon
                      ? <img src={feed.favicon} alt="" width="14" height="14" />
                      : <span className="sidebar__favicon-fallback">{feed.title?.[0] ?? '?'}</span>
                    }
                  </span>
                  <span className="sidebar__nav-label">{feed.title}</span>
                  {unread > 0 && (
                    <span className="sidebar__badge">{unread}</span>
                  )}
                </button>
              )
            })}
          </div>
        )}

        {/* Empty state */}
        {feeds.length === 0 && (
          <div className="sidebar__empty">
            <p>No feeds yet.</p>
            <p>Click <strong>+ Add Feed</strong> to get started.</p>
          </div>
        )}
      </nav>

      {/* Footer */}
      <div className="sidebar__footer">
        <button className="btn btn-ghost btn-sm sidebar__manage-btn" onClick={onManageFeeds}>
          ⚙ Manage feeds
        </button>
      </div>
    </aside>
  )
}
