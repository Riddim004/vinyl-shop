import { Router, type Request, type Response } from 'express'
import bcrypt from 'bcryptjs'
import { get } from '../db/connection.js'
import { asTrimmedString, isStrongEnoughPassword, isValidUsername } from '../utils/validation.js'

type AdminRow = { id: number; username: string; password_hash: string }

const router = Router()

router.post('/login', async (req: Request, res: Response): Promise<void> => {
    const username = asTrimmedString(req.body?.username)
    const password = asTrimmedString(req.body?.password)

    if (!isValidUsername(username) || !isStrongEnoughPassword(password)) {
        res.status(400).json({ success: false, error: 'Invalid credentials.' })
        return
    }

    const admin = await get<AdminRow>(
        'SELECT id, username, password_hash FROM admins WHERE username = ? LIMIT 1',
        [username],
    )
    if (!admin) {
        res.status(401).json({ success: false, error: 'Invalid credentials.' })
        return
    }

    const ok = await bcrypt.compare(password, admin.password_hash)
    if (!ok) {
        res.status(401).json({ success: false, error: 'Invalid credentials.' })
        return
    }

    req.session.regenerate((err) => {
        if (err) {
            res.status(500).json({ success: false, error: 'Failed to create session.' })
            return
        }
        req.session.adminId = admin.id
        delete req.session.userId
        res.json({ success: true, admin: { id: admin.id, username: admin.username } })
    })
})

router.post('/logout', async (req: Request, res: Response): Promise<void> => {
    req.session.destroy((err) => {
        if (err) {
            res.status(500).json({ success: false, error: 'Failed to logout.' })
            return
        }
        res.json({ success: true })
    })
})

router.get('/me', async (req: Request, res: Response): Promise<void> => {
    if (!req.session.adminId) {
        res.json({ success: true, admin: null })
        return
    }
    res.json({ success: true, admin: { id: req.session.adminId } })
})

export default router

