import { useState, useEffect, useCallback } from 'react'
import './App.css'

interface Story {
  id: number
  title: string
  url: string
  score: number
  by: string
  time: number
  descendants: number
}

type Theme = 'black' | 'white' | 'white-blue' | 'black-red'
type Category = 'top' | 'new' | 'best'

const THEMES: { key: Theme; label: string }[] = [
  { key: 'black', label: '⚫ Preto' },
  { key: 'white', label: '⚪ Branco' },
  { key: 'white-blue', label: '🔵 Branco/Azul' },
  { key: 'black-red', label: '🔴 Preto/Vermelho' },
]

const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'top', label: 'Top' },
  { key: 'new', label: 'Novas' },
  { key: 'best', label: 'Melhores' },
]

const API_BASE = 'https://hacker-news.firebaseio.com/v0'

function timeAgo(unix: number): string {
  const seconds = Math.floor(Date.now() / 1000 - unix)
  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  return `${days}d`
}

function App() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('hn-theme') as Theme) || 'black')
  const [stories, setStories] = useState<Story[]>([])
  const [category, setCategory] = useState<Category>('top')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(0)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('hn-theme', theme)
  }, [theme])

  const fetchStories = useCallback(async (cat: Category) => {
    setLoading(true)
    setError('')
    setPage(0)
    try {
      const res = await fetch(`${API_BASE}/${cat}stories.json`)
      if (!res.ok) throw new Error('Falha ao carregar')
      const ids: number[] = await res.json()
      const batch = ids.slice(0, 30)
      const items = await Promise.all(
        batch.map(async (id) => {
          const r = await fetch(`${API_BASE}/item/${id}.json`)
          return r.json() as Promise<Story>
        })
      )
      setStories(items.filter(Boolean))
    } catch {
      setError('Erro ao carregar notícias. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStories(category)
  }, [category, fetchStories])

  const displayedStories = stories.slice(page * 10, page * 10 + 10)
  const totalPages = Math.ceil(stories.length / 10)

  return (
    <div className="app">
      <div className="bg-grid" />
      <div className="bg-glow" />

      <header className="header">
        <div className="header-content">
          <h1 className="logo">
            <span className="logo-icon">⟁</span>
            HackerNews
            <span className="logo-sub">Terminal</span>
          </h1>
          <div className="theme-switcher">
            {THEMES.map((t) => (
              <button
                key={t.key}
                className={`theme-btn ${theme === t.key ? 'active' : ''}`}
                onClick={() => setTheme(t.key)}
                title={t.label}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <nav className="nav">
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            className={`nav-btn ${category === c.key ? 'active' : ''}`}
            onClick={() => setCategory(c.key)}
          >
            {c.label}
          </button>
        ))}
      </nav>

      <main className="main">
        {loading && (
          <div className="loader">
            <div className="loader-ring" />
            <span>Carregando sinais...</span>
          </div>
        )}

        {error && <div className="error">{error}</div>}

        {!loading && !error && (
          <>
            <div className="stories">
              {displayedStories.map((story, i) => (
                <article key={story.id} className="story-card" style={{ '--i': i } as React.CSSProperties}>
                  <div className="story-rank">{page * 10 + i + 1}</div>
                  <div className="story-body">
                    <h2 className="story-title">
                      <a href={story.url || `https://news.ycombinator.com/item?id=${story.id}`} target="_blank" rel="noopener noreferrer">
                        {story.title}
                      </a>
                    </h2>
                    <div className="story-meta">
                      <span className="story-score">▲ {story.score}</span>
                      <span className="story-author">{story.by}</span>
                      <span className="story-time">{timeAgo(story.time)}</span>
                      <span className="story-comments">💬 {story.descendants}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="pagination">
              <button
                className="page-btn"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
              >
                ‹ Anterior
              </button>
              <span className="page-info">{page + 1} / {totalPages}</span>
              <button
                className="page-btn"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
              >
                Próximo ›
              </button>
            </div>
          </>
        )}
      </main>

      <footer className="footer">
        <span>Dados da API oficial do HackerNews</span>
        <span className="footer-sep">//</span>
        <span>Interface futuristic v1.0</span>
      </footer>
    </div>
  )
}

export default App
