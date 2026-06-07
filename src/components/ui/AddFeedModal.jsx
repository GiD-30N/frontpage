import { useState } from 'react'
import { useFeedStore } from '../../store/useFeedStore'
import { validateFeedUrl } from '../../api/feedApi'
import './AddFeedModal.css'

export default function AddFeedModal({ onClose }) {
  const { addFeed, setItems, updateFeed, categories } = useFeedStore()

  const [url, setUrl]           = useState('')
  const [categoryId, setCatId]  = useState('')
  const [status, setStatus]     = useState('idle') // idle | validating | success | error
  const [errorMsg, setErrorMsg] = useState('')
  const [preview, setPreview]   = useState(null)   // feed meta after validation

  async function handleSubmit(e) {
    e.preventDefault()
    if (!url.trim()) return

    setStatus('validating')
    setErrorMsg('')
    setPreview(null)

    const result = await validateFeedUrl(url.trim())

    if (!result.valid) {
      setStatus('error')
      setErrorMsg(result.error || 'Could not load that feed. Check the URL and try again.')
      return
    }

    setStatus('success')
    setPreview(result.meta)
  }

  function handleAdd() {
    if (!preview) return

    // Build a new feed object and add it to the store
    const newFeed = {
      url:         url.trim(),
      title:       preview.title || url,
      description: preview.description || '',
      favicon:     preview.favicon || null,
      categoryId:  categoryId || null,
    }

    addFeed(newFeed)
    onClose()
  }

  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick} role="dialog" aria-modal="true" aria-label="Add feed">
      <div className="modal">
        <div className="modal__header">
          <h2 className="modal__title">Add a Feed</h2>
          <button className="modal__close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form className="modal__body" onSubmit={handleSubmit}>
          <div className="modal__field">
            <label className="modal__label" htmlFor="feed-url">Feed URL</label>
            <input
              id="feed-url"
              type="url"
              className="modal__input"
              placeholder="https://example.com/feed.xml"
              value={url}
              onChange={e => { setUrl(e.target.value); setStatus('idle'); setPreview(null) }}
              disabled={status === 'validating'}
              autoFocus
              required
            />
            <p className="modal__hint">Paste any RSS or Atom feed URL.</p>
          </div>

          <div className="modal__field">
            <label className="modal__label" htmlFor="feed-category">Category (optional)</label>
            <select
              id="feed-category"
              className="modal__input modal__select"
              value={categoryId}
              onChange={e => setCatId(e.target.value)}
            >
              <option value="">No category</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Validation feedback */}
          {status === 'validating' && (
            <div className="modal__feedback modal__feedback--loading">
              Checking feed…
            </div>
          )}

          {status === 'error' && (
            <div className="modal__feedback modal__feedback--error">
              ✕ {errorMsg}
            </div>
          )}

          {status === 'success' && preview && (
            <div className="modal__feedback modal__feedback--success">
              <strong>✓ Feed found</strong>
              <p>{preview.title}</p>
              {preview.description && <p className="modal__preview-desc">{preview.description}</p>}
            </div>
          )}

          <div className="modal__footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            {status !== 'success'
              ? (
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={status === 'validating' || !url.trim()}
                >
                  {status === 'validating' ? 'Checking…' : 'Validate Feed'}
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={handleAdd}>
                  Add Feed
                </button>
              )
            }
          </div>
        </form>
      </div>
    </div>
  )
}
