export type UserInfo = {
    id: number
    username: string
    email: string
    fullName?: string | null
}

export type AdminInfo = {
    id: number
    username?: string
}

export type VinylListItem = {
    id: number
    title: string
    artist: string
    record_type: 'Album' | 'EP' | 'Single' | string
    price_cents: number
    currency: string
    condition: string | null
    image_url: string | null
    created_at: string
}

export type VinylDetailItem = VinylListItem & {
    seller_user_id: number
    description: string | null
    release_date: string | null
    label: string | null
    genre: string | null
}

export type MyVinylItem = {
    id: number
    title: string
    artist: string
    record_type: 'Album' | 'EP' | 'Single' | string
    price_cents: number
    currency: string
    status: 'pending' | 'approved' | 'rejected' | string
    review_note: string | null
    reviewed_at: string | null
    created_at: string
    updated_at: string
}

export type MyVinylDetail = {
    id: number
    title: string
    artist: string
    record_type: 'Album' | 'EP' | 'Single' | string
    price_cents: number
    currency: string
    release_date: string | null
    label: string | null
    genre: string | null
    condition: string | null
    description: string | null
    image_url: string | null
    status: 'pending' | 'approved' | 'rejected' | string
    review_note: string | null
    reviewed_at: string | null
    created_at: string
    updated_at: string
}

export type PendingVinyl = {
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

export type AdminVinylDetail = PendingVinyl & {
    label: string | null
    genre: string | null
    description: string | null
    image_url: string | null
    status: string
    review_note: string | null
    reviewed_at: string | null
}

