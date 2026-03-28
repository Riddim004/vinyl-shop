import * as React from 'react'
import { cn } from '@/lib/utils'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'danger'
}

export function Button({ className, variant = 'primary', ...props }: ButtonProps) {
    const base =
        'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-zinc-400 disabled:opacity-50 disabled:cursor-not-allowed'
    const styles =
        variant === 'primary'
            ? 'bg-zinc-900 text-white hover:bg-zinc-800'
            : variant === 'danger'
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200'

    return <button className={cn(base, styles, className)} {...props} />
}

