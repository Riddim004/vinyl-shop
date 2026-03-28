import { Router, type Request, type Response } from 'express'
import { all, get, run } from '../db/connection.js'
import { requireUser } from '../middleware/auth.js'
import { asTrimmedString, clampText, parsePositiveInt } from '../utils/validation.js'

type MyVinylRow = {
    id: number
    title: string
    artist: string
    record_type: string
    price_cents: number
    currency: string
    status: string
    review_note: string | null
    reviewed_at: string | null
    created_at: string
    updated_at: string
}

type MyVinylDetailRow = {
    id: number
    title: string
    artist: string
    record_type: string
    price_cents: number
    currency: string
    release_date: string | null
    label: string | null
    genre: string | null
    condition: string | null
    description: string | null
    image_url: string | null
    status: string
    review_note: string | null
    reviewed_at: string | null
    created_at: string
    updated_at: string
}

const router = Router()

router.get('/', requireUser, async (req: Request, res: Response): Promise<void> => {
    const userId = req.session.userId as number
    const items = await all<MyVinylRow>(
        `SELECT id, title, artist, record_type, price_cents, currency, status, review_note, reviewed_at, created_at, updated_at
     FROM vinyls
     WHERE seller_user_id = ?
     ORDER BY created_at DESC`,
        [userId],
    )
    res.json({ success: true, items })
})

router.get('/:id', requireUser, async (req: Request, res: Response): Promise<void> => {
    const userId = req.session.userId as number
    const id = Number(req.params.id)
    if (!Number.isFinite(id)) {
        res.status(400).json({ success: false, error: 'Invalid id.' })
        return
    }

    const item = await get<MyVinylDetailRow>(
        `SELECT id, title, artist, record_type, price_cents, currency, release_date, label, genre, condition,
      description, image_url, status, review_note, reviewed_at, created_at, updated_at
     FROM vinyls
     WHERE id = ? AND seller_user_id = ?
     LIMIT 1`,
        [id, userId],
    )

    if (!item) {
        res.status(404).json({ success: false, error: 'Vinyl not found.' })
        return
    }

    res.json({ success: true, item })
})

router.post('/', requireUser, async (req: Request, res: Response): Promise<void> => {
    const userId = req.session.userId as number
    const title = clampText(asTrimmedString(req.body?.title), 120)
    const artist = clampText(asTrimmedString(req.body?.artist), 120)
    const recordType = asTrimmedString(req.body?.recordType)
    const priceCents = parsePositiveInt(req.body?.priceCents)
    const releaseDate = clampText(asTrimmedString(req.body?.releaseDate), 20)
    const label = clampText(asTrimmedString(req.body?.label), 80)
    const genre = clampText(asTrimmedString(req.body?.genre), 60)
    const condition = clampText(asTrimmedString(req.body?.condition), 20)
    const description = clampText(asTrimmedString(req.body?.description), 1000)
    const imageUrl = clampText(asTrimmedString(req.body?.imageUrl), 500)

    if (!title || !artist || !['Album', 'EP', 'Single'].includes(recordType) || !priceCents) {
        res.status(400).json({ success: false, error: 'Please provide valid vinyl data.' })
        return
    }

    await run(
        `INSERT INTO vinyls (
      seller_user_id, title, artist, record_type, release_date, label, genre, condition,
      price_cents, description, image_url, status, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', datetime('now'))`,
        [
            userId,
            title,
            artist,
            recordType,
            releaseDate || null,
            label || null,
            genre || null,
            condition || null,
            priceCents,
            description || null,
            imageUrl || null,
        ],
    )

    const created = await get<{ id: number }>('SELECT last_insert_rowid() as id')
    res.status(201).json({ success: true, id: created?.id })
})

router.put('/:id', requireUser, async (req: Request, res: Response): Promise<void> => {
    const userId = req.session.userId as number
    const id = Number(req.params.id)
    if (!Number.isFinite(id)) {
        res.status(400).json({ success: false, error: 'Invalid id.' })
        return
    }

    const existing = await get<{ id: number; status: string }>(
        'SELECT id, status FROM vinyls WHERE id = ? AND seller_user_id = ? LIMIT 1',
        [id, userId],
    )
    if (!existing) {
        res.status(404).json({ success: false, error: 'Vinyl not found.' })
        return
    }

    const title = clampText(asTrimmedString(req.body?.title), 120)
    const artist = clampText(asTrimmedString(req.body?.artist), 120)
    const recordType = asTrimmedString(req.body?.recordType)
    const priceCents = parsePositiveInt(req.body?.priceCents)
    const releaseDate = clampText(asTrimmedString(req.body?.releaseDate), 20)
    const label = clampText(asTrimmedString(req.body?.label), 80)
    const genre = clampText(asTrimmedString(req.body?.genre), 60)
    const condition = clampText(asTrimmedString(req.body?.condition), 20)
    const description = clampText(asTrimmedString(req.body?.description), 1000)
    const imageUrl = clampText(asTrimmedString(req.body?.imageUrl), 500)

    if (!title || !artist || !['Album', 'EP', 'Single'].includes(recordType) || !priceCents) {
        res.status(400).json({ success: false, error: 'Please provide valid vinyl data.' })
        return
    }

    await run(
        `UPDATE vinyls
     SET title = ?, artist = ?, record_type = ?, release_date = ?, label = ?, genre = ?, condition = ?,
         price_cents = ?, description = ?, image_url = ?,
         status = 'pending', reviewed_by_admin_id = NULL, reviewed_at = NULL, review_note = NULL,
         updated_at = datetime('now')
     WHERE id = ? AND seller_user_id = ?`,
        [
            title,
            artist,
            recordType,
            releaseDate || null,
            label || null,
            genre || null,
            condition || null,
            priceCents,
            description || null,
            imageUrl || null,
            id,
            userId,
        ],
    )

    res.json({ success: true })
})

router.delete('/:id', requireUser, async (req: Request, res: Response): Promise<void> => {
    const userId = req.session.userId as number
    const id = Number(req.params.id)
    if (!Number.isFinite(id)) {
        res.status(400).json({ success: false, error: 'Invalid id.' })
        return
    }
    await run('DELETE FROM vinyls WHERE id = ? AND seller_user_id = ?', [id, userId])
    res.json({ success: true })
})

export default router

