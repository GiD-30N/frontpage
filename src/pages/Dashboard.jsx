import { useState, useEffect } from 'react'
import { useFeedStore } from '../store/useFeedStore'
import { fetchAllFeeds } from '../api/feedApi'
import Sidebar from '../components/layout/Sidebar'
import FeedList from '../components/feed/FeedList'
import AddFeedModal from '../components/ui/AddFeedModal'
import ManageFeedsModal from '../components/ui/ManageFeedsModal'
import './Dashboard.css'

export default function Dashboard() {
  const { feeds, setItems, updateFeed } = useFeedStore()

  const [activeCategoryId, setActiveCategoryId] = useState(null)
  const [showAddModal, setShowAddModal]          = useState(false)
  const [showManageModal, setShowManageModal]    = useState(false)
  const [refreshing, setRefreshing]              = useState(false)
  const [sidebarOpen, setSidebarOpen]            = useState(true)

  // Fetch all feeds on first load
  useEffect(() => {
    if (feeds.length > 0) {
      loadFeeds()
    }
  }, [])

  // Re-fetch whenever feeds list changes (e.g. user added a new one)
  useEffect(() => {
    if (feeds.length > 0) {
      loadFeeds()
    }
  }, [feeds.length])

  async function loadFeeds() {
    setRefreshing(true)
    const results = await fetchAllFeeds(feeds)

    results.forEach(result => {
      if (result.status === 'ok') {
        setItems(result.feedId, result.items)
        updateFeed(result.feedId, {
          status:      'active',
          lastFetched: result.fetchedAt,
          // Update title from feed meta if we don't have a custom one
          title: result.meta.title,
        })
      } else {
        updateFeed(result.feedId, { status: 'error' })
      }
    })

    setRefreshing(false)
  }

  return (
    <div className="dashboard">
      {/* Mobile header */}
      <header className="dashboard__mobile-header">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => setSidebarOpen(o => !o)}
          aria-label="Toggle sidebar"
        >
          ☰
        </button>
        <span className="dashboard__mobile-title">Frontpage</span>
        <button
          className="btn btn-ghost btn-sm"
          onClick={loadFeeds}
          disabled={refreshing}
          aria-label="Refresh feeds"
        >
          {refreshing ? '↻' : '↺'}
        </button>
      </header>

      <div className="dashboard__body">
        {/* Sidebar */}
        {sidebarOpen && (
          <Sidebar
            activeCategoryId={activeCategoryId}
            onSelectCategory={(id) => {
              setActiveCategoryId(id)
              if (window.innerWidth < 768) setSidebarOpen(false)
            }}
            onAddFeed={() => setShowAddModal(true)}
            onManageFeeds={() => setShowManageModal(true)}
          />
        )}

        {/* Main content */}
        <main className="dashboard__main">
          {/* Desktop toolbar */}
          <div className="dashboard__toolbar">
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setSidebarOpen(o => !o)}
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
            >
              ☰
            </button>
            <div className="dashboard__toolbar-right">
              {refreshing && (
                <span className="dashboard__refresh-label">Refreshing feeds…</span>
              )}
              <button
                className="btn btn-secondary btn-sm"
                onClick={loadFeeds}
                disabled={refreshing}
              >
                {refreshing ? 'Refreshing…' : '↺ Refresh'}
              </button>
            </div>
          </div>

          <FeedList activeCategoryId={activeCategoryId} />
        </main>
      </div>

      {/* Add Feed Modal */}
      {showAddModal && (
        <AddFeedModal onClose={() => setShowAddModal(false)} />
      )}

      {/* Manage Feeds Modal */}
      {showManageModal && (
        <ManageFeedsModal onClose={() => setShowManageModal(false)} />
      )}
    </div>
  )
}
