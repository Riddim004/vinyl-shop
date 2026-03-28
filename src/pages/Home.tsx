import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Disc3, Sparkles } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import type { VinylListItem } from '@/types/models'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useAuthStore } from '@/stores/authStore'

export default function Home() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [items, setItems] = useState<VinylListItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, admin, initialized } = useAuthStore()
  const showGuestActions = initialized && !user && !admin

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)
    apiFetch<{ items: VinylListItem[] }>('/api/vinyls?sort=created_desc&limit=6')
      .then((res) => {
        if (!alive) return
        setItems(res.items)
        setLoading(false)
      })
      .catch((e) => {
        if (!alive) return
        setError(e instanceof Error ? e.message : 'Failed to load')
        setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const cards = useMemo(() => items, [items])

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-white to-zinc-100">
        <div className={`grid gap-6 p-6 md:p-10 ${showGuestActions ? 'md:grid-cols-2' : ''}`}>
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white">
              <Sparkles className="h-3.5 w-3.5" />
              Trusted by vinyl lovers
            </div>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Buy and sell vinyl records with a clean, moderated experience.
            </h1>
            <p className="text-sm text-zinc-600">
              Search by artist, album, single, or EP. Sellers submit listings for admin approval.
            </p>

            <form
              className="flex flex-col gap-3 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault()
                const qs = new URLSearchParams()
                if (q.trim()) qs.set('q', q.trim())
                navigate(`/search?${qs.toString()}`)
              }}
            >
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search: artist, album, single or EP"
                aria-label="Search"
              />
              <Button type="submit">
                Search
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </div>

          {showGuestActions ? (
            <div className="rounded-xl border border-zinc-200 bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Disc3 className="h-4 w-4" />
                What you can do
              </div>
              <ul className="mt-3 space-y-2 text-sm text-zinc-700">
                <li>Register (18+) and keep your session across pages</li>
                <li>Post new listings and manage your own inventory</li>
                <li>Admins review and approve before going public</li>
              </ul>
              <div className="mt-4 flex gap-2">
                <Link to="/register" className="text-sm font-medium text-zinc-900 underline underline-offset-4">
                  Create an account
                </Link>
                <span className="text-sm text-zinc-400">·</span>
                <Link to="/admin/login" className="text-sm font-medium text-zinc-900 underline underline-offset-4">
                  Admin login
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-900">Latest approved vinyls</h2>
          <Link to="/search" className="text-sm text-zinc-700 underline underline-offset-4">
            Browse all
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-3 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl border border-zinc-200 bg-white" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
        ) : (
          <div className="grid gap-3 md:grid-cols-3">
            {cards.map((it) => (
              <Link
                key={it.id}
                to={`/vinyl/${it.id}`}
                className="group rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start gap-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md border border-zinc-200 bg-zinc-50">
                    {it.image_url ? (
                      <img src={it.image_url} alt={`${it.title} cover`} className="h-full w-full object-cover" />
                    ) : null}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-zinc-900 group-hover:underline group-hover:underline-offset-4">
                          {it.title}
                        </div>
                        <div className="mt-1 truncate text-xs text-zinc-600">{it.artist}</div>
                        <div className="mt-2 text-xs text-zinc-500">{it.record_type}</div>
                      </div>
                      <div className="rounded-md bg-zinc-900 px-2 py-1 text-xs font-medium text-white">
                        ${(it.price_cents / 100).toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

