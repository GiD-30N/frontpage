import { useState } from 'react'
import { useFeedStore } from '../../store/useFeedStore'
import ImportOpmlButton from './ImportOpmlButton'
import './ManageFeedsModal.css'

export default function ManageFeedsModal({ onClose }) {
  const { feeds, categories, removeFeed, items } = useFeedStore()
  const [confirmId, setConfirmId] = useState(null)

  function getCategoryName(catId) {
    return categories.find(c => c.id === catId)?.name ?? 'Uncategorised'
  }

  function getItemCount(feedId) {
    return items.filter(i => i.feedId === feedId).length
  }

  function handleRemove(feedId) {
    if (confirmId === feedId) {
      removeFeed(feedId)
      setConfirmId(null)
    } else {
      setConfirmId(feedId)
    }
  }

  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal manage-modal">

        <div className="modal__header">
          <h2 className="modal__title">Manage Feeds</h2>
          <button className="modal__close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="manage-modal__body">

          {/* Import section */}
          <div className="manage-modal__section">
            <p className="manage-modal__section-label">Import</p>
            <ImportOpmlButton />
          </div>

          {/* Feeds list */}
          <div className="manage-modal__section">
            <p className="manage-modal__section-label">
              Your feeds
              <span className="manage-modal__count">{feeds.length}</span>
            </p>

            {feeds.length === 0 ? (
              <p className="manage-modal__empty">
                No feeds added yet. Use the button above to load samples, or add a feed manually.
              </p>
            ) : (
              <ul className="manage-modal__feed-list">
                {feeds.map(feed => (
                  <li key={feed.id} className="manage-modal__feed-item">
                    <div className="manage-modal__feed-info">
                      {/* Status dot */}
                      <span
                        className={`manage-modal__status-dot manage-modal__status-dot--${feed.status ?? 'active'}`}
                        title={feed.status === 'error' ? 'Feed failed to load' : 'Active'}
                      />
                      <div className="manage-modal__feed-meta">
                        <span className="manage-modal__feed-title">{feed.title}</span>
                        <span className="manage-modal__feed-sub">
                          {getCategoryName(feed.categoryId)} · {getItemCount(feed.id)} items
                        </span>
                        <span className="manage-modal__feed-url" title={feed.url}>
                          {feed.url}
                        </span>
                      </div>
                    </div>

                    {/* Remove button — two-step confirm */}
                    <button
                      className={`btn btn-sm ${confirmId === feed.id ? 'btn-danger' : 'btn-ghost'}`}
                      onClick={() => handleRemove(feed.id)}
                      title={confirmId === feed.id ? 'Click again to confirm removal' : 'Remove feed'}
                    >
                      {confirmId === feed.id ? 'Confirm remove' : 'Remove'}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
