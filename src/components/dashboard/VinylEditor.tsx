import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'

export type VinylFormState = {
    id?: number
    title: string
    artist: string
    recordType: 'Album' | 'EP' | 'Single'
    priceCents: string
    releaseDate: string
    label: string
    genre: string
    condition: string
    imageUrl: string
    description: string
}

export function VinylEditor({
    title,
    form,
    onChange,
    onSubmit,
    onCancel,
    saving,
    error,
}: {
    title: string
    form: VinylFormState
    onChange: (next: VinylFormState) => void
    onSubmit: () => void
    onCancel: (() => void) | null
    saving: boolean
    error: string | null
}) {
    const toRecordType = (value: string): VinylFormState['recordType'] => {
        if (value === 'Album' || value === 'EP' || value === 'Single') return value
        return 'Album'
    }

    return (
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <div className="text-sm font-semibold">{title}</div>
            <div className="mt-1 text-xs text-zinc-500">
                New and updated listings are marked as pending until an admin approves them.
            </div>

            <form
                className="mt-4 space-y-3"
                onSubmit={(e) => {
                    e.preventDefault()
                    onSubmit()
                }}
            >
                <div className="grid gap-3 md:grid-cols-2">
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Title</label>
                        <Input value={form.title} onChange={(e) => onChange({ ...form, title: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Artist</label>
                        <Input value={form.artist} onChange={(e) => onChange({ ...form, artist: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Type</label>
                        <Select value={form.recordType} onChange={(e) => onChange({ ...form, recordType: toRecordType(e.target.value) })}>
                            <option value="Album">Album</option>
                            <option value="EP">EP</option>
                            <option value="Single">Single</option>
                        </Select>
                    </div>
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Price (cents)</label>
                        <Input value={form.priceCents} onChange={(e) => onChange({ ...form, priceCents: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Release date</label>
                        <Input
                            value={form.releaseDate}
                            onChange={(e) => onChange({ ...form, releaseDate: e.target.value })}
                            placeholder="YYYY-MM-DD"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Condition</label>
                        <Input
                            value={form.condition}
                            onChange={(e) => onChange({ ...form, condition: e.target.value })}
                            placeholder="NM, VG+, VG..."
                        />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Label</label>
                        <Input value={form.label} onChange={(e) => onChange({ ...form, label: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Genre</label>
                        <Input value={form.genre} onChange={(e) => onChange({ ...form, genre: e.target.value })} />
                    </div>
                </div>
                <div>
                    <label className="text-xs font-medium text-zinc-700">Cover image URL</label>
                    <Input value={form.imageUrl} onChange={(e) => onChange({ ...form, imageUrl: e.target.value })} />
                </div>
                <div>
                    <label className="text-xs font-medium text-zinc-700">Description</label>
                    <textarea
                        className="min-h-28 w-full rounded-md border border-zinc-200 bg-white p-3 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200"
                        value={form.description}
                        onChange={(e) => onChange({ ...form, description: e.target.value })}
                        placeholder="Notes about the record, shipping, etc."
                    />
                </div>

                {error ? <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

                <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                    {onCancel ? (
                        <Button type="button" variant="secondary" onClick={onCancel} disabled={saving}>
                            Cancel edit
                        </Button>
                    ) : null}
                    <Button type="submit" disabled={saving}>
                        {saving ? 'Saving...' : form.id ? 'Update & resubmit' : 'Create listing'}
                    </Button>
                </div>
            </form>
        </div>
    )
}

