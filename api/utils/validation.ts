export function asTrimmedString(value: unknown): string {
    if (typeof value !== 'string') return ''
    return value.trim()
}

export function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidUsername(username: string): boolean {
    return /^[a-zA-Z0-9_]{3,24}$/.test(username)
}

export function isStrongEnoughPassword(password: string): boolean {
    if (password.length < 8) return false
    const hasLetter = /[A-Za-z]/.test(password)
    const hasNumber = /\d/.test(password)
    return hasLetter && hasNumber
}

export function clampText(text: string, maxLen: number): string {
    return text.length > maxLen ? text.slice(0, maxLen) : text
}

export function parsePositiveInt(value: unknown): number | null {
    const n = typeof value === 'number' ? value : Number(value)
    if (!Number.isFinite(n)) return null
    const int = Math.trunc(n)
    if (int <= 0) return null
    return int
}

