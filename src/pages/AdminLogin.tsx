import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export default function AdminLogin() {
    const navigate = useNavigate()
    const { loginAdmin, loading, error, admin, user } = useAuthStore()
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')

    const disabled = useMemo(() => loading || !!admin || !!user, [loading, admin, user])

    return (
        <div className="mx-auto max-w-md space-y-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                <h1 className="text-lg font-semibold">Admin login</h1>
                <p className="mt-1 text-sm text-zinc-600">Review and approve user submissions.</p>

                <form
                    className="mt-5 space-y-3"
                    onSubmit={(e) => {
                        e.preventDefault()
                        void loginAdmin({ username, password })
                            .then(() => navigate('/admin'))
                            .catch(() => { })
                    }}
                >
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Admin username</label>
                        <Input value={username} onChange={(e) => setUsername(e.target.value)} />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Password</label>
                        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    {error ? <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}
                    <Button type="submit" className="w-full" disabled={disabled}>
                        Login
                    </Button>
                </form>
                <div className="mt-4 text-sm text-zinc-600">
                    Not an admin?{' '}
                    <Link to="/" className="font-medium text-zinc-900 underline underline-offset-4">
                        Go back
                    </Link>
                </div>
            </div>
        </div>
    )
}

