import { Router, type Request, type Response } from 'express'
import { all, get } from '../db/connection.js'
import { asTrimmedString } from '../utils/validation.js'

type VinylListRow = {
    id: number
    title: string
    artist: string
    record_type: string
    price_cents: number
    currency: string
    condition: string | null
    image_url: string | null
    created_at: string
}

type VinylDetailRow = VinylListRow & {
    description: string | null
    release_date: string | null
    label: string | null
    genre: string | null
    seller_user_id: number
}

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
    const q = asTrimmedString(req.query.q)
    const recordType = asTrimmedString(req.query.type)
    const sort = asTrimmedString(req.query.sort)
    const limitRaw = asTrimmedString(req.query.limit)

    const limit = Math.min(Math.max(Number(limitRaw || 24) || 24, 1), 60)
    const where: string[] = ["status = 'approved'"]
    const params: Array<string | number> = []

    if (q) {
        where.push('(artist LIKE ? OR title LIKE ?)')
        const like = `%${q}%`
        params.push(like, like)
    }

    if (recordType && ['Album', 'EP', 'Single'].includes(recordType)) {
        where.push('record_type = ?')
        params.push(recordType)
    }

    let orderBy = 'created_at DESC'
    if (sort === 'price_asc') orderBy = 'price_cents ASC'
    if (sort === 'price_desc') orderBy = 'price_cents DESC'
    if (sort === 'title_asc') orderBy = 'title ASC'

    const sql = `SELECT id, title, artist, record_type, price_cents, currency, condition, image_url, created_at
    FROM vinyls
    WHERE ${where.join(' AND ')}
    ORDER BY ${orderBy}
    LIMIT ${limit}`

    const items = await all<VinylListRow>(sql, params)
    res.json({ success: true, items })
})

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id)
    if (!Number.isFinite(id)) {
        res.status(400).json({ success: false, error: 'Invalid id.' })
        return
    }

    const row = await get<VinylDetailRow>(
        `SELECT id, seller_user_id, title, artist, record_type, release_date, label, genre, condition,
      price_cents, currency, description, image_url, created_at
     FROM vinyls
     WHERE id = ? AND status = 'approved'
     LIMIT 1`,
        [id],
    )

    if (!row) {
        res.status(404).json({ success: false, error: 'Vinyl not found.' })
        return
    }
    res.json({ success: true, item: row })
})

export default router

