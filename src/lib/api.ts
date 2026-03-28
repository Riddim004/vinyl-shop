export type ApiSuccess<T> = T & { success: true }
export type ApiError = { success: false; error: string }

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null
}

async function readJsonSafely(res: Response): Promise<unknown> {
    const text = await res.text()
    if (!text) return null
    try {
        return JSON.parse(text)
    } catch {
        return null
    }
}

export async function apiFetch<T>(
    path: string,
    init: RequestInit = {},
): Promise<ApiSuccess<T>> {
    const headers = new Headers(init.headers)
    if (init.body && !headers.get('Content-Type')) {
        headers.set('Content-Type', 'application/json')
    }

    const res = await fetch(path, {
        ...init,
        headers,
        credentials: 'include',
    })

    const data = await readJsonSafely(res)
    if (!res.ok) {
        const msg = isObject(data) && typeof data.error === 'string' ? data.error : `Request failed (${res.status})`
        throw new Error(msg)
    }

    if (!isObject(data) || data.success !== true) {
        const msg = isObject(data) && typeof data.error === 'string' ? data.error : 'Request failed'
        throw new Error(msg)
    }

    return data as ApiSuccess<T>
}

