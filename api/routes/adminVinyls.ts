import { Router, type Request, type Response } from 'express'
import { all, get, run } from '../db/connection.js'
import { requireAdmin } from '../middleware/auth.js'
import { asTrimmedString, clampText } from '../utils/validation.js'

type PendingRow = {
    id: number
    title: string
    artist: string
    record_type: string
    price_cents: number
    release_date: string | null
    condition: string | null
    created_at: string
    seller_user_id: number
}

type AdminVinylDetailRow = PendingRow & {
    label: string | null
    genre: string | null
    description: string | null
    image_url: string | null
    status: string
    review_note: string | null
    reviewed_at: string | null
}

const router = Router()

router.get('/pending', requireAdmin, async (req: Request, res: Response): Promise<void> => {
    const items = await all<PendingRow>(
        `SELECT id, title, artist, record_type, price_cents, release_date, condition, created_at, seller_user_id
     FROM vinyls
     WHERE status = 'pending'
     ORDER BY created_at ASC
     LIMIT 100`,
    )
    res.json({ success: true, items })
})

router.get('/:id', requireAdmin, async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id)
    if (!Number.isFinite(id)) {
        res.status(400).json({ success: false, error: 'Invalid id.' })
        return
    }

    const item = await get<AdminVinylDetailRow>(
        `SELECT id, title, artist, record_type, price_cents, release_date, condition, created_at, seller_user_id,
      label, genre, description, image_url, status, review_note, reviewed_at
     FROM vinyls
     WHERE id = ?
     LIMIT 1`,
        [id],
    )

    if (!item) {
        res.status(404).json({ success: false, error: 'Vinyl not found.' })
        return
    }

    res.json({ success: true, item })
})

router.post('/:id/approve', requireAdmin, async (req: Request, res: Response): Promise<void> => {
    const adminId = req.session.adminId as number
    const id = Number(req.params.id)
    if (!Number.isFinite(id)) {
        res.status(400).json({ success: false, error: 'Invalid id.' })
        return
    }

    const existing = await get<{ id: number }>('SELECT id FROM vinyls WHERE id = ? LIMIT 1', [id])
    if (!existing) {
        res.status(404).json({ success: false, error: 'Vinyl not found.' })
        return
    }

    const note = clampText(asTrimmedString(req.body?.note), 200)

    await run(
        `UPDATE vinyls
     SET status = 'approved', reviewed_by_admin_id = ?, reviewed_at = datetime('now'), review_note = ?, updated_at = datetime('now')
     WHERE id = ?`,
        [adminId, note || null, id],
    )
    res.json({ success: true })
})

router.post('/:id/reject', requireAdmin, async (req: Request, res: Response): Promise<void> => {
    const adminId = req.session.adminId as number
    const id = Number(req.params.id)
    if (!Number.isFinite(id)) {
        res.status(400).json({ success: false, error: 'Invalid id.' })
        return
    }

    const existing = await get<{ id: number }>('SELECT id FROM vinyls WHERE id = ? LIMIT 1', [id])
    if (!existing) {
        res.status(404).json({ success: false, error: 'Vinyl not found.' })
        return
    }

    const note = clampText(asTrimmedString(req.body?.note), 200)
    if (!note) {
        res.status(400).json({ success: false, error: 'Please provide a rejection note.' })
        return
    }

    await run(
        `UPDATE vinyls
     SET status = 'rejected', reviewed_by_admin_id = ?, reviewed_at = datetime('now'), review_note = ?, updated_at = datetime('now')
     WHERE id = ?`,
        [adminId, note, id],
    )
    res.json({ success: true })
})

export default router

