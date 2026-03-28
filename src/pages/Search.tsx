import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Filter, Search as SearchIcon } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import type { VinylListItem } from '@/types/models'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'

export default function Search() {
    const [params, setParams] = useSearchParams()
    const [items, setItems] = useState<VinylListItem[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const q = params.get('q') ?? ''
    const type = params.get('type') ?? ''
    const sort = params.get('sort') ?? 'created_desc'

    useEffect(() => {
        let alive = true
        setLoading(true)
        setError(null)
        const qs = new URLSearchParams()
        if (q) qs.set('q', q)
        if (type) qs.set('type', type)
        if (sort && sort !== 'created_desc') qs.set('sort', sort)

        apiFetch<{ items: VinylListItem[] }>(`/api/vinyls?${qs.toString()}`)
            .then((res) => {
                if (!alive) return
                setItems(res.items)
                setLoading(false)
            })
            .catch((e) => {
                if (!alive) return
                setError(e instanceof Error ? e.message : 'Failed to search')
                setLoading(false)
            })
        return () => {
            alive = false
        }
    }, [q, type, sort])

    const appliedLabel = useMemo(() => {
        const bits = []
        if (q) bits.push(`Query: "${q}"`)
        if (type) bits.push(`Type: ${type}`)
        return bits.join(' · ') || 'Showing all approved vinyls'
    }, [q, type])

    return (
        <div className="space-y-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                            <SearchIcon className="h-4 w-4" />
                            Search
                        </div>
                        <div className="text-xs text-zinc-500">{appliedLabel}</div>
                    </div>

                    <form
                        className="grid gap-3 sm:grid-cols-4"
                        onSubmit={(e) => {
                            e.preventDefault()
                            const form = new FormData(e.currentTarget)
                            const next = new URLSearchParams(params)
                            const nq = String(form.get('q') || '').trim()
                            const nt = String(form.get('type') || '')
                            const ns = String(form.get('sort') || 'created_desc')
                            if (nq) next.set('q', nq)
                            else next.delete('q')
                            if (nt) next.set('type', nt)
                            else next.delete('type')
                            if (ns && ns !== 'created_desc') next.set('sort', ns)
                            else next.delete('sort')
                            setParams(next)
                        }}
                    >
                        <div className="sm:col-span-2">
                            <Input name="q" defaultValue={q} placeholder="Artist, album, single or EP" />
                        </div>
                        <Select name="type" defaultValue={type} aria-label="Type">
                            <option value="">All types</option>
                            <option value="Album">Album</option>
                            <option value="EP">EP</option>
                            <option value="Single">Single</option>
                        </Select>
                        <Select name="sort" defaultValue={sort} aria-label="Sort">
                            <option value="created_desc">Newest</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                            <option value="title_asc">Title: A → Z</option>
                        </Select>
                        <div className="sm:col-span-4">
                            <Button type="submit" className="w-full sm:w-auto">
                                <Filter className="h-4 w-4" />
                                Apply filters
                            </Button>
                        </div>
                    </form>
                </div>
            </div>

            {loading ? (
                <div className="grid gap-3 md:grid-cols-3">
                    {Array.from({ length: 9 }).map((_, i) => (
                        <div key={i} className="h-28 animate-pulse rounded-xl border border-zinc-200 bg-white" />
                    ))}
                </div>
            ) : error ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
            ) : items.length === 0 ? (
                <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-600">
                    No results. Try a different query.
                </div>
            ) : (
                <div className="grid gap-3 md:grid-cols-3">
                    {items.map((it) => (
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
        </div>
    )
}

