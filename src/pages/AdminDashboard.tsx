import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, XCircle } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { apiFetch } from '@/lib/api'
import type { AdminVinylDetail, PendingVinyl } from '@/types/models'
import { Button } from '@/components/ui/Button'

export default function AdminDashboard() {
    const navigate = useNavigate()
    const { admin, user, initialized } = useAuthStore()
    const [items, setItems] = useState<PendingVinyl[]>([])
    const [selected, setSelected] = useState<AdminVinylDetail | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [note, setNote] = useState('')
    const [working, setWorking] = useState(false)

    const load = () => {
        setLoading(true)
        setError(null)
        apiFetch<{ items: PendingVinyl[] }>('/api/admin/vinyls/pending')
            .then((res) => {
                setItems(res.items)
                setLoading(false)
            })
            .catch((e) => {
                setError(e instanceof Error ? e.message : 'Failed to load')
                setLoading(false)
            })
    }

    useEffect(() => {
        if (user) {
            navigate('/dashboard')
            return
        }
        if (initialized && !admin) {
            navigate('/admin/login')
            return
        }
        if (admin) load()
    }, [admin, initialized, navigate, user])

    return (
        <div className="space-y-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                <h1 className="text-lg font-semibold">Admin dashboard</h1>
                <div className="mt-1 text-sm text-zinc-600">Approve or reject pending listings.</div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                    <div className="text-sm font-semibold">Pending queue</div>
                    <div className="mt-1 text-xs text-zinc-500">Click an item to review details.</div>

                    {loading ? (
                        <div className="mt-4 space-y-2">
                            {Array.from({ length: 8 }).map((_, i) => (
                                <div key={i} className="h-12 animate-pulse rounded-md border border-zinc-200 bg-zinc-50" />
                            ))}
                        </div>
                    ) : error ? (
                        <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
                    ) : items.length === 0 ? (
                        <div className="mt-4 rounded-md border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-600">
                            No pending submissions.
                        </div>
                    ) : (
                        <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200">
                            <div className="max-h-[460px] overflow-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="sticky top-0 bg-zinc-50 text-xs text-zinc-500">
                                        <tr>
                                            <th className="px-3 py-2">Title</th>
                                            <th className="px-3 py-2">Type</th>
                                            <th className="px-3 py-2">Price</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-200">
                                        {items.map((it) => (
                                            <tr
                                                key={it.id}
                                                className="cursor-pointer hover:bg-zinc-50"
                                                onClick={() => {
                                                    setSelected(null)
                                                    setNote('')
                                                    void apiFetch<{ item: AdminVinylDetail }>(`/api/admin/vinyls/${it.id}`)
                                                        .then((res) => setSelected(res.item))
                                                        .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load detail'))
                                                }}
                                            >
                                                <td className="px-3 py-2">
                                                    <div className="font-medium text-zinc-900">{it.title}</div>
                                                    <div className="text-xs text-zinc-500">{it.artist}</div>
                                                </td>
                                                <td className="px-3 py-2 text-zinc-700">{it.record_type}</td>
                                                <td className="px-3 py-2 text-zinc-700">${(it.price_cents / 100).toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                    <div className="text-sm font-semibold">Review panel</div>
                    <div className="mt-1 text-xs text-zinc-500">Approve to publish; reject requires a note.</div>

                    {!selected ? (
                        <div className="mt-4 rounded-md border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-600">
                            Select a pending item to review.
                        </div>
                    ) : (
                        <div className="mt-4 space-y-3">
                            <div className="grid gap-3 md:grid-cols-5">
                                <div className="md:col-span-2">
                                    <div className="aspect-square overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
                                        {selected.image_url ? (
                                            <img src={selected.image_url} alt="Cover" className="h-full w-full object-cover" />
                                        ) : null}
                                    </div>
                                </div>
                                <div className="space-y-2 md:col-span-3">
                                    <div>
                                        <div className="text-xs text-zinc-500">{selected.record_type}</div>
                                        <div className="text-lg font-semibold">{selected.title}</div>
                                        <div className="text-sm text-zinc-600">{selected.artist}</div>
                                    </div>
                                    <div className="text-sm text-zinc-700">Price: ${(selected.price_cents / 100).toFixed(2)}</div>
                                    <div className="text-sm text-zinc-700">Seller: #{selected.seller_user_id}</div>
                                    <div className="text-sm text-zinc-700">Release date: {selected.release_date || 'N/A'}</div>
                                    <div className="text-sm text-zinc-700">Condition: {selected.condition || 'N/A'}</div>
                                </div>
                            </div>

                            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700">
                                {selected.description || 'No description provided.'}
                            </div>

                            <div>
                                <label className="text-xs font-medium text-zinc-700">Review note</label>
                                <textarea
                                    className="mt-1 min-h-24 w-full rounded-md border border-zinc-200 bg-white p-3 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200"
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder="Optional for approval; required for rejection"
                                />
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                                <Button
                                    variant="secondary"
                                    disabled={working}
                                    onClick={() => {
                                        setSelected(null)
                                        setNote('')
                                    }}
                                >
                                    Clear
                                </Button>
                                <Button
                                    disabled={working}
                                    onClick={() => {
                                        setWorking(true)
                                        setError(null)
                                        void apiFetch<Record<string, never>>(`/api/admin/vinyls/${selected.id}/approve`, {
                                            method: 'POST',
                                            body: JSON.stringify({ note }),
                                        })
                                            .then(() => {
                                                setWorking(false)
                                                setSelected(null)
                                                setNote('')
                                                load()
                                            })
                                            .catch((e) => {
                                                setWorking(false)
                                                setError(e instanceof Error ? e.message : 'Approve failed')
                                            })
                                    }}
                                >
                                    <CheckCircle2 className="h-4 w-4" />
                                    Approve
                                </Button>
                                <Button
                                    variant="danger"
                                    disabled={working}
                                    onClick={() => {
                                        setWorking(true)
                                        setError(null)
                                        void apiFetch<Record<string, never>>(`/api/admin/vinyls/${selected.id}/reject`, {
                                            method: 'POST',
                                            body: JSON.stringify({ note }),
                                        })
                                            .then(() => {
                                                setWorking(false)
                                                setSelected(null)
                                                setNote('')
                                                load()
                                            })
                                            .catch((e) => {
                                                setWorking(false)
                                                setError(e instanceof Error ? e.message : 'Reject failed')
                                            })
                                    }}
                                >
                                    <XCircle className="h-4 w-4" />
                                    Reject
                                </Button>
                            </div>

                            {error ? <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

