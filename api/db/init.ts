import bcrypt from 'bcryptjs'
import { all, get, run } from './connection.js'

type CountRow = { count: number }

export async function initDatabase(): Promise<void> {
    await run(
        `CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    )

    await run(
        `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT,
      is_retailer INTEGER NOT NULL DEFAULT 1,
      fee_paid INTEGER NOT NULL DEFAULT 0,
      age_confirmed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    )

    await run(
        `CREATE TABLE IF NOT EXISTS vinyls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      seller_user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      record_type TEXT NOT NULL,
      release_date TEXT,
      label TEXT,
      genre TEXT,
      condition TEXT,
      price_cents INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      description TEXT,
      image_url TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      reviewed_by_admin_id INTEGER,
      reviewed_at TEXT,
      review_note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    )

    await run('CREATE INDEX IF NOT EXISTS idx_vinyls_status ON vinyls(status)')
    await run('CREATE INDEX IF NOT EXISTS idx_vinyls_artist ON vinyls(artist)')
    await run('CREATE INDEX IF NOT EXISTS idx_vinyls_title ON vinyls(title)')
    await run('CREATE INDEX IF NOT EXISTS idx_vinyls_seller ON vinyls(seller_user_id)')

    await seedAdmins()
    await seedUsers()
    await seedVinyls()
}

async function seedAdmins(): Promise<void> {
    const row = await get<CountRow>('SELECT COUNT(*) as count FROM admins')
    if ((row?.count ?? 0) >= 2) return

    const admins = [
        { username: 'admin1', email: 'admin1@musiconline.com', password: 'AdminPass!1' },
        { username: 'admin2', email: 'admin2@musiconline.com', password: 'AdminPass!2' },
    ]
    for (const a of admins) {
        const hash = await bcrypt.hash(a.password, 10)
        await run(
            'INSERT OR IGNORE INTO admins (username, email, password_hash) VALUES (?, ?, ?)',
            [a.username, a.email, hash],
        )
    }
}

async function seedUsers(): Promise<void> {
    const row = await get<CountRow>('SELECT COUNT(*) as count FROM users')
    if ((row?.count ?? 0) > 0) return

    const users = [
        {
            username: 'seller_amy',
            email: 'amy@example.com',
            password: 'UserPass!1',
            full_name: 'Amy Parker',
            fee_paid: 1,
            age_confirmed: 1,
        },
        {
            username: 'seller_ben',
            email: 'ben@example.com',
            password: 'UserPass!2',
            full_name: 'Ben Howard',
            fee_paid: 1,
            age_confirmed: 1,
        },
    ]
    for (const u of users) {
        const hash = await bcrypt.hash(u.password, 10)
        await run(
            'INSERT INTO users (username, email, password_hash, full_name, fee_paid, age_confirmed) VALUES (?, ?, ?, ?, ?, ?)',
            [u.username, u.email, hash, u.full_name, u.fee_paid, u.age_confirmed],
        )
    }
}

async function seedVinyls(): Promise<void> {
    const row = await get<CountRow>('SELECT COUNT(*) as count FROM vinyls')
    if ((row?.count ?? 0) >= 15) return

    const sellers = await all<{ id: number }>('SELECT id FROM users ORDER BY id ASC')
    const sellerId = sellers[0]?.id ?? 1

    const items = [
        {
            artist: 'Pink Floyd',
            title: 'The Dark Side of the Moon',
            record_type: 'Album',
            release_date: '1973-03-01',
            genre: 'Progressive Rock',
            label: 'Harvest',
            condition: 'VG+',
            price_cents: 4599,
            image_url:
                'https://upload.wikimedia.org/wikipedia/en/thumb/a/ab/The_Dark_Side_of_the_Moon_cover.svg/1280px-The_Dark_Side_of_the_Moon_cover.svg.png',
        },
        {
            artist: 'The Beatles',
            title: 'Abbey Road',
            record_type: 'Album',
            release_date: '1969-09-26',
            genre: 'Rock',
            label: 'Apple',
            condition: 'VG',
            price_cents: 3899,
            image_url: 'https://upload.wikimedia.org/wikipedia/commons/a/a4/The_Beatles_Abbey_Road_album_cover.jpg',
        },
        {
            artist: 'Nirvana',
            title: 'Nevermind',
            record_type: 'Album',
            release_date: '1991-09-24',
            genre: 'Grunge',
            label: 'DGC',
            condition: 'NM',
            price_cents: 3299,
            image_url: 'https://upload.wikimedia.org/wikipedia/en/b/b7/NirvanaNevermindalbumcover.jpg',
        },
        {
            artist: 'Miles Davis',
            title: 'Kind of Blue',
            record_type: 'Album',
            release_date: '1959-08-17',
            genre: 'Jazz',
            label: 'Columbia',
            condition: 'VG+',
            price_cents: 5499,
            image_url:
                'https://upload.wikimedia.org/wikipedia/en/thumb/1/10/Miles_Davis_-_Kind_of_Blue_album_cover.jpg/250px-Miles_Davis_-_Kind_of_Blue_album_cover.jpg',
        },
        {
            artist: 'Radiohead',
            title: 'OK Computer',
            record_type: 'Album',
            release_date: '1997-05-21',
            genre: 'Alternative',
            label: 'Parlophone',
            condition: 'NM',
            price_cents: 4099,
            image_url: 'https://upload.wikimedia.org/wikipedia/en/b/ba/Radioheadokcomputer.png',
        },
        {
            artist: 'Daft Punk',
            title: 'Random Access Memories',
            record_type: 'Album',
            release_date: '2013-05-17',
            genre: 'Electronic',
            label: 'Columbia',
            condition: 'NM',
            price_cents: 4999,
            image_url: 'https://upload.wikimedia.org/wikipedia/en/2/26/Daft_Punk_-_Random_Access_Memories.png',
        },
        {
            artist: 'David Bowie',
            title: 'Heroes',
            record_type: 'Album',
            release_date: '1977-10-14',
            genre: 'Art Rock',
            label: 'RCA',
            condition: 'VG',
            price_cents: 2799,
            image_url: 'https://upload.wikimedia.org/wikipedia/en/7/7b/David_Bowie_-_Heroes.png',
        },
        {
            artist: 'Kendrick Lamar',
            title: 'To Pimp a Butterfly',
            record_type: 'Album',
            release_date: '2015-03-15',
            genre: 'Hip-Hop',
            label: 'TDE',
            condition: 'NM',
            price_cents: 3699,
            image_url: 'https://upload.wikimedia.org/wikipedia/en/f/f6/Kendrick_Lamar_-_To_Pimp_a_Butterfly.png',
        },
        {
            artist: 'Fleetwood Mac',
            title: 'Rumours',
            record_type: 'Album',
            release_date: '1977-02-04',
            genre: 'Rock',
            label: 'Warner Bros.',
            condition: 'VG+',
            price_cents: 3399,
            image_url: 'https://upload.wikimedia.org/wikipedia/en/f/fb/FMacRumours.PNG',
        },
        {
            artist: 'Joy Division',
            title: 'Love Will Tear Us Apart',
            record_type: 'Single',
            release_date: '1980-06-27',
            genre: 'Post-Punk',
            label: 'Factory',
            condition: 'VG',
            price_cents: 1899,
            image_url:
                'https://upload.wikimedia.org/wikipedia/en/thumb/9/9d/Love_will_tear_us_apart.jpg/250px-Love_will_tear_us_apart.jpg',
        },
        {
            artist: 'The Rolling Stones',
            title: 'Gimme Shelter',
            record_type: 'Single',
            release_date: '1969-12-05',
            genre: 'Rock',
            label: 'Decca',
            condition: 'G+',
            price_cents: 1299,
            image_url: 'https://upload.wikimedia.org/wikipedia/en/f/ff/Gimme_Shelter_Rolling_Stones.jpg',
        },
        {
            artist: 'The Smiths',
            title: 'Hatful of Hollow',
            record_type: 'Album',
            release_date: '1984-11-12',
            genre: 'Indie',
            label: 'Rough Trade',
            condition: 'VG+',
            price_cents: 3199,
            image_url: 'https://upload.wikimedia.org/wikipedia/en/1/15/HatfulofHollow84.jpg',
        },
        {
            artist: 'Aphex Twin',
            title: 'Windowlicker',
            record_type: 'EP',
            release_date: '1999-03-22',
            genre: 'Electronic',
            label: 'Warp',
            condition: 'NM',
            price_cents: 2299,
            image_url:
                'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/94/0e/e2/940ee299-7cac-3037-6e09-073e55df7023/cover.jpg/1200x630bb.jpg',
        },
        {
            artist: 'Billie Eilish',
            title: "don't smile at me",
            record_type: 'EP',
            release_date: '2017-08-11',
            genre: 'Pop',
            label: 'Darkroom',
            condition: 'NM',
            price_cents: 2199,
            image_url: 'https://upload.wikimedia.org/wikipedia/en/2/2f/Billie_Eilish_-_Don%27t_Smile_at_Me.png',
        },
        {
            artist: 'Prince',
            title: 'Purple Rain',
            record_type: 'Album',
            release_date: '1984-06-25',
            genre: 'Pop',
            label: 'Warner Bros.',
            condition: 'VG+',
            price_cents: 4299,
            image_url: 'https://upload.wikimedia.org/wikipedia/en/9/9c/Princepurplerain.jpg',
        },
    ]

    for (const it of items) {
        await run(
            `INSERT INTO vinyls (
        seller_user_id, title, artist, record_type, release_date, label, genre, condition,
        price_cents, description, image_url, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved')`,
            [
                sellerId,
                it.title,
                it.artist,
                it.record_type,
                it.release_date,
                it.label,
                it.genre,
                it.condition,
                it.price_cents,
                'Well-kept record from a smoke-free home. Ships safely in a padded mailer.',
                it.image_url || 'https://placehold.co/800x800?text=Vinyl+Cover',
            ],
        )
    }
}

