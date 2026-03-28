import { Edit3, Trash2 } from 'lucide-react'
import type { MyVinylItem } from '@/types/models'
import { Button } from '@/components/ui/Button'

function statusBadge(status: string) {
    if (status === 'approved') return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    if (status === 'rejected') return 'bg-red-50 text-red-700 border-red-200'
    return 'bg-amber-50 text-amber-800 border-amber-200'
}

export function MyListingsTable({
    items,
    loading,
    error,
    onEdit,
    onDelete,
}: {
    items: MyVinylItem[]
    loading: boolean
    error: string | null
    onEdit: (id: number) => void
    onDelete: (id: number) => void
}) {
    if (loading) {
        return (
            <div className="mt-4 space-y-2">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-12 animate-pulse rounded-md border border-zinc-200 bg-zinc-50" />
                ))}
            </div>
        )
    }

    if (error) {
        return <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
    }

    if (items.length === 0) {
        return (
            <div className="mt-4 rounded-md border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-600">
                No listings yet. Create one on the right.
            </div>
        )
    }

    return (
        <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200">
            <div className="max-h-[420px] overflow-auto">
                <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 bg-zinc-50 text-xs text-zinc-500">
                        <tr>
                            <th className="px-3 py-2">Title</th>
                            <th className="px-3 py-2">Status</th>
                            <th className="px-3 py-2">Price</th>
                            <th className="px-3 py-2" />
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200">
                        {items.map((it) => (
                            <tr key={it.id} className="hover:bg-zinc-50">
                                <td className="px-3 py-2">
                                    <div className="font-medium text-zinc-900">{it.title}</div>
                                    <div className="text-xs text-zinc-500">{it.artist}</div>
                                    {it.review_note ? <div className="mt-1 text-xs text-zinc-600">Review: {it.review_note}</div> : null}
                                </td>
                                <td className="px-3 py-2">
                                    <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${statusBadge(it.status)}`}>
                                        {it.status}
                                    </span>
                                </td>
                                <td className="px-3 py-2 text-zinc-700">${(it.price_cents / 100).toFixed(2)}</td>
                                <td className="px-3 py-2">
                                    <div className="flex justify-end gap-1">
                                        <Button type="button" variant="secondary" className="h-9 px-3" onClick={() => onEdit(it.id)}>
                                            <Edit3 className="h-4 w-4" />
                                        </Button>
                                        <Button type="button" variant="danger" className="h-9 px-3" onClick={() => onDelete(it.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

