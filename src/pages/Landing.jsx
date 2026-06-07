import './Landing.css'

const FEATURES = [
  {
    icon: '📡',
    title: 'All your feeds, one place',
    description:
      'Add any RSS or Atom feed from blogs, newsletters, and publications. Everything you follow in a single, organised dashboard.',
  },
  {
    icon: '🗂️',
    title: 'Organised by category',
    description:
      'Group feeds into categories like Frontend, Design, or AI. Browse everything, or zoom into just what matters right now.',
  },
  {
    icon: '✅',
    title: 'Track what you have read',
    description:
      'Unread counts per feed and category. Mark items read as you go, or clear a whole feed in one click.',
  },
  {
    icon: '🔍',
    title: 'Search across everything',
    description:
      'Find any article across all your feeds instantly. Filter by source, category, or date range.',
  },
]

const FEEDS_PREVIEW = [
  { name: 'CSS-Tricks',      category: 'Frontend',        favicon: '🎨' },
  { name: 'Smashing Magazine', category: 'Design',        favicon: '📐' },
  { name: 'The Verge',       category: 'General Tech',    favicon: '⚡' },
  { name: 'Dev.to',          category: 'Backend & DevOps', favicon: '🛠️' },
  { name: 'Hacker News',     category: 'General Tech',    favicon: '🔶' },
  { name: 'OpenAI Blog',     category: 'AI & ML',         favicon: '🤖' },
]

export default function Landing({ onGetStarted }) {
  return (
    <div className="landing">

      {/* ---- Nav ---- */}
      <header className="landing-nav">
        <div className="landing-nav__inner">
          <div className="landing-nav__brand">
            <span className="landing-nav__logo">F</span>
            <span className="landing-nav__name">Frontpage</span>
          </div>
          <button className="btn btn-primary" onClick={onGetStarted}>
            Get Started
          </button>
        </div>
      </header>

      {/* ---- Hero ---- */}
      <section className="landing-hero">
        <div className="landing-hero__inner">
          <div className="landing-hero__badge">RSS &amp; Atom feed reader</div>
          <h1 className="landing-hero__headline">
            Your personalised front page<br />
            <span className="landing-hero__accent">for tech content</span>
          </h1>
          <p className="landing-hero__sub">
            Stop juggling bookmarks, email newsletters, and browser tabs.
            Frontpage pulls everything you follow into one calm, well-designed dashboard.
          </p>
          <div className="landing-hero__ctas">
            <button className="btn btn-primary btn-lg" onClick={onGetStarted}>
              Get Started — it's free
            </button>
          </div>

          {/* Mini feed preview */}
          <div className="landing-hero__preview">
            <div className="preview-bar">
              <span className="preview-bar__dot preview-bar__dot--red" />
              <span className="preview-bar__dot preview-bar__dot--yellow" />
              <span className="preview-bar__dot preview-bar__dot--green" />
              <span className="preview-bar__label">frontpage.app</span>
            </div>
            <div className="preview-body">
              <div className="preview-sidebar">
                <p className="preview-sidebar__label">Categories</p>
                {['All Items', 'Frontend', 'Design', 'AI & ML'].map((c, i) => (
                  <div key={c} className={`preview-sidebar__item ${i === 0 ? 'active' : ''}`}>
                    {c}
                  </div>
                ))}
              </div>
              <div className="preview-feed">
                {FEEDS_PREVIEW.map((feed) => (
                  <div className="preview-item" key={feed.name}>
                    <span className="preview-item__favicon">{feed.favicon}</span>
                    <div className="preview-item__meta">
                      <span className="preview-item__source">{feed.name}</span>
                      <span className="preview-item__category">{feed.category}</span>
                    </div>
                    <div className="preview-item__unread" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---- Features ---- */}
      <section className="landing-features">
        <div className="landing-features__inner">
          <h2 className="landing-features__title">Everything you need to stay informed</h2>
          <div className="landing-features__grid">
            {FEATURES.map((f) => (
              <div className="feature-card" key={f.title}>
                <div className="feature-card__icon">{f.icon}</div>
                <h3 className="feature-card__title">{f.title}</h3>
                <p className="feature-card__desc">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- CTA Banner ---- */}
      <section className="landing-cta">
        <div className="landing-cta__inner">
          <h2 className="landing-cta__title">Ready to clean up your reading life?</h2>
          <p className="landing-cta__sub">Add your first feed in under 30 seconds.</p>
          <button className="btn btn-primary btn-lg" onClick={onGetStarted}>
            Open Dashboard
          </button>
        </div>
      </section>

      {/* ---- Footer ---- */}
      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <span className="landing-nav__brand">
            <span className="landing-nav__logo">F</span>
            <span className="landing-nav__name">Frontpage</span>
          </span>
          <p className="landing-footer__copy">Built with React · Your feeds, your data</p>
        </div>
      </footer>

    </div>
  )
}
