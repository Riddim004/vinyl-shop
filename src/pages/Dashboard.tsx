import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { MyListingsTable } from '@/components/dashboard/MyListingsTable'
import { VinylEditor, type VinylFormState } from '@/components/dashboard/VinylEditor'
import { Button } from '@/components/ui/Button'
import { useAuthStore } from '@/stores/authStore'
import type { MyVinylDetail, MyVinylItem } from '@/types/models'

const emptyForm: VinylFormState = {
    title: '',
    artist: '',
    recordType: 'Album',
    priceCents: '1999',
    releaseDate: '',
    label: '',
    genre: '',
    condition: '',
    imageUrl: 'https://placehold.co/800x800?text=Vinyl+Cover',
    description: '',
}

export default function Dashboard() {
    const navigate = useNavigate()
    const { user, admin, initialized } = useAuthStore()
    const [items, setItems] = useState<MyVinylItem[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [form, setForm] = useState<VinylFormState>(emptyForm)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (admin) {
            navigate('/admin')
            return
        }
        if (initialized && !user) {
            navigate('/login')
        }
    }, [admin, initialized, navigate, user])

    const load = () => {
        setLoading(true)
        setError(null)
        apiFetch<{ items: MyVinylItem[] }>('/api/my/vinyls')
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
        if (!user) return
        load()
    }, [user])

    const editorTitle = useMemo(
        () => (form.id ? 'Edit listing (resubmits for approval)' : 'Create new listing'),
        [form.id],
    )

    const toRecordType = (value: string): VinylFormState['recordType'] => {
        if (value === 'Album' || value === 'EP' || value === 'Single') return value
        return 'Album'
    }

    const handleEdit = (id: number) => {
        setError(null)
        void apiFetch<{ item: MyVinylDetail }>(`/api/my/vinyls/${id}`)
            .then((res) => {
                setForm({
                    id: res.item.id,
                    title: res.item.title,
                    artist: res.item.artist,
                    recordType: toRecordType(res.item.record_type),
                    priceCents: String(res.item.price_cents),
                    releaseDate: res.item.release_date || '',
                    label: res.item.label || '',
                    genre: res.item.genre || '',
                    condition: res.item.condition || '',
                    imageUrl: res.item.image_url || '',
                    description: res.item.description || '',
                })
            })
            .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load listing'))
    }

    const handleDelete = (id: number) => {
        const ok = window.confirm('Delete this listing? This cannot be undone.')
        if (!ok) return
        setError(null)
        void apiFetch<Record<string, never>>(`/api/my/vinyls/${id}`, { method: 'DELETE' })
            .then(() => load())
            .catch((e) => setError(e instanceof Error ? e.message : 'Delete failed'))
    }

    const handleSubmit = () => {
        setSaving(true)
        setError(null)
        const payload = {
            title: form.title,
            artist: form.artist,
            recordType: form.recordType,
            priceCents: Number(form.priceCents),
            releaseDate: form.releaseDate,
            label: form.label,
            genre: form.genre,
            condition: form.condition,
            imageUrl: form.imageUrl,
            description: form.description,
        }
        const request = form.id
            ? apiFetch<Record<string, never>>(`/api/my/vinyls/${form.id}`, {
                method: 'PUT',
                body: JSON.stringify(payload),
            })
            : apiFetch<{ id: number }>('/api/my/vinyls', { method: 'POST', body: JSON.stringify(payload) })
        void request
            .then(() => {
                setForm(emptyForm)
                load()
                setSaving(false)
            })
            .catch((e) => {
                setError(e instanceof Error ? e.message : 'Save failed')
                setSaving(false)
            })
    }

    return (
        <div className="space-y-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-lg font-semibold">My dashboard</h1>
                        <div className="mt-1 text-sm text-zinc-600">Manage your own vinyl listings (CRUD).</div>
                    </div>
                    <Button onClick={() => setForm(emptyForm)}>
                        <Plus className="h-4 w-4" />
                        New listing
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                    <div className="text-sm font-semibold">My listings</div>
                    <div className="mt-1 text-xs text-zinc-500">Only approved listings appear publicly.</div>
                    <MyListingsTable
                        items={items}
                        loading={loading}
                        error={error}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                </div>

                <VinylEditor
                    title={editorTitle}
                    form={form}
                    onChange={setForm}
                    onSubmit={handleSubmit}
                    onCancel={form.id ? () => setForm(emptyForm) : null}
                    saving={saving}
                    error={error}
                />
            </div>
        </div>
    )
}

