import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Tag, User2 } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import type { VinylDetailItem } from '@/types/models'
import { Button } from '@/components/ui/Button'

export default function VinylDetail() {
    const { id } = useParams()
    const [item, setItem] = useState<VinylDetailItem | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let alive = true
        const num = Number(id)
        if (!Number.isFinite(num)) {
            setError('Invalid id')
            return
        }
        setLoading(true)
        setError(null)
        apiFetch<{ item: VinylDetailItem }>(`/api/vinyls/${num}`)
            .then((res) => {
                if (!alive) return
                setItem(res.item)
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
    }, [id])

    if (loading) {
        return <div className="h-56 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
    }

    if (error) {
        return (
            <div className="space-y-3">
                <Link to="/search" className="inline-flex items-center gap-2 text-sm text-zinc-700 underline underline-offset-4">
                    <ArrowLeft className="h-4 w-4" />
                    Back to search
                </Link>
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
            </div>
        )
    }

    if (!item) return null

    return (
        <div className="space-y-4">
            <Link to="/search" className="inline-flex items-center gap-2 text-sm text-zinc-700 underline underline-offset-4">
                <ArrowLeft className="h-4 w-4" />
                Back to search
            </Link>

            <div className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-5 md:grid-cols-5">
                <div className="md:col-span-2">
                    <div className="aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
                        {item.image_url ? (
                            <img src={item.image_url} alt="Vinyl cover" className="h-full w-full object-cover" />
                        ) : null}
                    </div>
                </div>

                <div className="space-y-3 md:col-span-3">
                    <div>
                        <div className="text-xs text-zinc-500">{item.record_type}</div>
                        <h1 className="text-xl font-semibold tracking-tight">{item.title}</h1>
                        <div className="mt-1 text-sm text-zinc-600">{item.artist}</div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <div className="rounded-md bg-zinc-900 px-2.5 py-1 text-sm font-semibold text-white">
                            ${(item.price_cents / 100).toFixed(2)}
                        </div>
                        {item.condition ? (
                            <div className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-sm text-zinc-700">
                                Condition: {item.condition}
                            </div>
                        ) : null}
                    </div>

                    <div className="grid gap-2 text-sm text-zinc-700 md:grid-cols-2">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-zinc-500" />
                            <span>{item.release_date || 'Release date: N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Tag className="h-4 w-4 text-zinc-500" />
                            <span>{item.label || 'Label: N/A'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <User2 className="h-4 w-4 text-zinc-500" />
                            <span>Seller #{item.seller_user_id}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Tag className="h-4 w-4 text-zinc-500" />
                            <span>{item.genre || 'Genre: N/A'}</span>
                        </div>
                    </div>

                    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700">
                        {item.description || 'No description provided.'}
                    </div>

                    <Button variant="secondary" disabled>
                        Contact seller (prototype)
                    </Button>
                </div>
            </div>
        </div>
    )
}

