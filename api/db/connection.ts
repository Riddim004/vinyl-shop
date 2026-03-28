import path from 'path'
import fs from 'fs'
import sqlite3 from 'sqlite3'

type SqlParams = Array<string | number | null>

let db: sqlite3.Database | null = null

export function getDb(): sqlite3.Database {
    if (db) return db
    const dataDir = path.join(process.cwd(), 'api', 'data')
    fs.mkdirSync(dataDir, { recursive: true })
    const dbPath = path.join(dataDir, 'musiconline.db')
    db = new sqlite3.Database(dbPath)
    return db
}

export function run(sql: string, params: SqlParams = []): Promise<void> {
    const database = getDb()
    return new Promise((resolve, reject) => {
        database.run(sql, params, (err) => {
            if (err) reject(err)
            else resolve()
        })
    })
}

export function get<T>(sql: string, params: SqlParams = []): Promise<T | undefined> {
    const database = getDb()
    return new Promise((resolve, reject) => {
        database.get(sql, params, (err, row) => {
            if (err) reject(err)
            else resolve(row as T | undefined)
        })
    })
}

export function all<T>(sql: string, params: SqlParams = []): Promise<T[]> {
    const database = getDb()
    return new Promise((resolve, reject) => {
        database.all(sql, params, (err, rows) => {
            if (err) reject(err)
            else resolve((rows ?? []) as T[])
        })
    })
}

