import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Main app store — persisted to localStorage.
 *
 * Shape:
 *   feeds      []  — feed subscriptions the user has added
 *   items      []  — fetched feed items (capped per feed)
 *   categories []  — user-defined categories
 *   readItems  Set — set of item IDs the user has read
 *   prefs      {}  — layout / UI preferences
 */

const MAX_ITEMS_PER_FEED = 50   // keep localStorage under ~5 MB

export const useFeedStore = create(
  persist(
    (set, get) => ({

      /* ---- State ---- */
      feeds: [],
      items: [],
      categories: [
        { id: 'cat-frontend',  name: 'Frontend' },
        { id: 'cat-design',    name: 'Design' },
        { id: 'cat-backend',   name: 'Backend & DevOps' },
        { id: 'cat-general',   name: 'General Tech' },
        { id: 'cat-ai',        name: 'AI & ML' },
      ],
      readItems: [],          // stored as array (Set isn't JSON-serialisable)
      bookmarks: [],
      prefs: {
        layout: 'list',       // 'list' | 'card'
        sidebarOpen: true,
      },

      /* ---- Feed actions ---- */
      addFeed: (feed) => set((state) => ({
        feeds: [...state.feeds, {
          id: `feed-${Date.now()}`,
          title: feed.title || feed.url,
          url: feed.url,
          description: feed.description || '',
          favicon: feed.favicon || null,
          categoryId: feed.categoryId || null,
          status: 'active',
          lastFetched: null,
          ...feed,
        }]
      })),

      removeFeed: (feedId) => set((state) => ({
        feeds: state.feeds.filter(f => f.id !== feedId),
        items: state.items.filter(i => i.feedId !== feedId),
      })),

      updateFeed: (feedId, updates) => set((state) => ({
        feeds: state.feeds.map(f => f.id === feedId ? { ...f, ...updates } : f),
      })),

      /* ---- Item actions ---- */
      setItems: (feedId, newItems) => set((state) => {
        // Remove old items for this feed, add fresh ones (capped)
        const otherItems = state.items.filter(i => i.feedId !== feedId)
        const capped = newItems.slice(0, MAX_ITEMS_PER_FEED)
        return { items: [...otherItems, ...capped] }
      }),

      /* ---- Read / unread ---- */
      markRead: (itemId) => set((state) => ({
        readItems: state.readItems.includes(itemId)
          ? state.readItems
          : [...state.readItems, itemId],
      })),

      markUnread: (itemId) => set((state) => ({
        readItems: state.readItems.filter(id => id !== itemId),
      })),

      markAllReadForFeed: (feedId) => set((state) => {
        const feedItemIds = state.items
          .filter(i => i.feedId === feedId)
          .map(i => i.id)
        const merged = [...new Set([...state.readItems, ...feedItemIds])]
        return { readItems: merged }
      }),

      isRead: (itemId) => get().readItems.includes(itemId),

      /* ---- Bookmarks ---- */
      toggleBookmark: (itemId) => set((state) => ({
        bookmarks: state.bookmarks.includes(itemId)
          ? state.bookmarks.filter(id => id !== itemId)
          : [...state.bookmarks, itemId],
      })),

      isBookmarked: (itemId) => get().bookmarks.includes(itemId),

      /* ---- Categories ---- */
      addCategory: (name) => set((state) => ({
        categories: [...state.categories, {
          id: `cat-${Date.now()}`,
          name,
        }]
      })),

      removeCategory: (catId) => set((state) => ({
        categories: state.categories.filter(c => c.id !== catId),
        feeds: state.feeds.map(f =>
          f.categoryId === catId ? { ...f, categoryId: null } : f
        ),
      })),

      /* ---- Prefs ---- */
      setLayout: (layout) => set((state) => ({
        prefs: { ...state.prefs, layout }
      })),

      toggleSidebar: () => set((state) => ({
        prefs: { ...state.prefs, sidebarOpen: !state.prefs.sidebarOpen }
      })),
    }),

    {
      name: 'frontpage-storage',
      // Exclude nothing — we want full persistence
    }
  )
)
