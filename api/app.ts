/**
 * This is a API server
 */

import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.js'
import adminAuthRoutes from './routes/adminAuth.js'
import vinylRoutes from './routes/vinyls.js'
import myVinylRoutes from './routes/myVinyls.js'
import adminVinylRoutes from './routes/adminVinyls.js'
import session from 'express-session'
import connectSqlite3 from 'connect-sqlite3'
import fs from 'fs'

// load env
dotenv.config()

const app: express.Application = express()

app.set('trust proxy', 1)

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
)
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

const SQLiteStore = connectSqlite3(session)
const sessionDir = path.join(process.cwd(), 'api', 'data')
fs.mkdirSync(sessionDir, { recursive: true })
app.use(
  session({
    store: new SQLiteStore({
      db: 'sessions.db',
      dir: sessionDir,
    }),
    secret: process.env.SESSION_SECRET || 'dev-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
)

/**
 * API Routes
 */
app.use('/api/auth', authRoutes)
app.use('/api/admin-auth', adminAuthRoutes)
app.use('/api/vinyls', vinylRoutes)
app.use('/api/my/vinyls', myVinylRoutes)
app.use('/api/admin/vinyls', adminVinylRoutes)

/**
 * health
 */
app.use(
  '/api/health',
  (req: Request, res: Response): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
