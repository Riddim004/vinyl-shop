/**
 * This is a user authentication API route demo.
 * Handle user registration, login, token management, etc.
 */
import { Router, type Request, type Response } from 'express'
import bcrypt from 'bcryptjs'
import { get, run } from '../db/connection.js'
import {
  asTrimmedString,
  isStrongEnoughPassword,
  isValidEmail,
  isValidUsername,
} from '../utils/validation.js'

const router = Router()

/**
 * User Login
 * POST /api/auth/register
 */
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  const username = asTrimmedString(req.body?.username)
  const email = asTrimmedString(req.body?.email)
  const fullName = asTrimmedString(req.body?.fullName)
  const password = asTrimmedString(req.body?.password)
  const confirmPassword = asTrimmedString(req.body?.confirmPassword)
  const ageConfirmed = req.body?.ageConfirmed === true
  const feePaid = req.body?.feePaid === true

  if (!ageConfirmed) {
    res.status(400).json({ success: false, error: 'You must confirm you are 18+.' })
    return
  }

  if (!isValidUsername(username)) {
    res.status(400).json({ success: false, error: 'Username must be 3-24 characters (letters, numbers, underscore).' })
    return
  }

  if (!isValidEmail(email)) {
    res.status(400).json({ success: false, error: 'Please provide a valid email.' })
    return
  }

  if (!isStrongEnoughPassword(password) || password !== confirmPassword) {
    res.status(400).json({ success: false, error: 'Password must be at least 8 chars and match confirmation.' })
    return
  }

  const existing = await get<{ id: number }>(
    'SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1',
    [username, email],
  )
  if (existing) {
    res.status(409).json({ success: false, error: 'Username or email already exists.' })
    return
  }

  const hash = await bcrypt.hash(password, 10)
  await run(
    'INSERT INTO users (username, email, password_hash, full_name, fee_paid, age_confirmed) VALUES (?, ?, ?, ?, ?, ?)',
    [username, email, hash, fullName || null, feePaid ? 1 : 0, ageConfirmed ? 1 : 0],
  )

  const created = await get<{ id: number }>('SELECT last_insert_rowid() as id')
  req.session.regenerate((err) => {
    if (err) {
      res.status(500).json({ success: false, error: 'Failed to create session.' })
      return
    }
    req.session.userId = created?.id
    delete req.session.adminId
    res.status(201).json({
      success: true,
      user: { id: created?.id, username, email, fullName: fullName || null },
    })
  })
})

/**
 * User Login
 * POST /api/auth/login
 */
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const usernameOrEmail = asTrimmedString(req.body?.usernameOrEmail)
  const password = asTrimmedString(req.body?.password)

  if (!usernameOrEmail || !password) {
    res.status(400).json({ success: false, error: 'Please provide username/email and password.' })
    return
  }

  const user = await get<{ id: number; username: string; email: string; password_hash: string }>(
    'SELECT id, username, email, password_hash FROM users WHERE username = ? OR email = ? LIMIT 1',
    [usernameOrEmail, usernameOrEmail],
  )
  if (!user) {
    res.status(401).json({ success: false, error: 'Invalid credentials.' })
    return
  }

  const ok = await bcrypt.compare(password, user.password_hash)
  if (!ok) {
    res.status(401).json({ success: false, error: 'Invalid credentials.' })
    return
  }

  req.session.regenerate((err) => {
    if (err) {
      res.status(500).json({ success: false, error: 'Failed to create session.' })
      return
    }
    req.session.userId = user.id
    delete req.session.adminId
    res.json({ success: true, user: { id: user.id, username: user.username, email: user.email } })
  })
})

/**
 * User Logout
 * POST /api/auth/logout
 */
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
  if (!req.session.userId) {
    res.json({ success: true, user: null })
    return
  }
  const user = await get<{ id: number; username: string; email: string; full_name: string | null }>(
    'SELECT id, username, email, full_name FROM users WHERE id = ? LIMIT 1',
    [req.session.userId],
  )
  if (!user) {
    res.json({ success: true, user: null })
    return
  }
  res.json({
    success: true,
    user: { id: user.id, username: user.username, email: user.email, fullName: user.full_name },
  })
})

export default router
