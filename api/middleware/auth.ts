import type { Request, Response, NextFunction } from 'express'

export function requireUser(req: Request, res: Response, next: NextFunction): void {
    if (!req.session.userId) {
        res.status(401).json({ success: false, error: 'You must be logged in.' })
        return
    }
    next()
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
    if (!req.session.adminId) {
        res.status(401).json({ success: false, error: 'Admin login required.' })
        return
    }
    next()
}

