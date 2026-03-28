import { Link } from 'react-router-dom'

export default function NotFound() {
    return (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <div className="text-lg font-semibold">Page not found</div>
            <div className="mt-1 text-sm text-zinc-600">The page you are looking for does not exist.</div>
            <div className="mt-4">
                <Link to="/" className="text-sm font-medium text-zinc-900 underline underline-offset-4">
                    Go back home
                </Link>
            </div>
        </div>
    )
}

