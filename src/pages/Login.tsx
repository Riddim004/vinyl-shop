import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export default function Login() {
    const navigate = useNavigate()
    const { loginUser, loading, error, user, admin } = useAuthStore()
    const [usernameOrEmail, setUsernameOrEmail] = useState('')
    const [password, setPassword] = useState('')

    const disabled = useMemo(() => loading || !!user || !!admin, [loading, user, admin])

    return (
        <div className="mx-auto max-w-md space-y-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                <h1 className="text-lg font-semibold">User login</h1>
                <p className="mt-1 text-sm text-zinc-600">Sign in to manage your listings.</p>

                <form
                    className="mt-5 space-y-3"
                    onSubmit={(e) => {
                        e.preventDefault()
                        void loginUser({ usernameOrEmail, password })
                            .then(() => navigate('/dashboard'))
                            .catch(() => { })
                    }}
                >
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Username or email</label>
                        <Input value={usernameOrEmail} onChange={(e) => setUsernameOrEmail(e.target.value)} />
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
                    No account?{' '}
                    <Link to="/register" className="font-medium text-zinc-900 underline underline-offset-4">
                        Register
                    </Link>
                </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                <div className="text-sm font-semibold">Admin?</div>
                <div className="mt-1 text-sm text-zinc-600">Use the secure admin login page.</div>
                <div className="mt-3">
                    <Link to="/admin/login" className="text-sm font-medium text-zinc-900 underline underline-offset-4">
                        Go to admin login
                    </Link>
                </div>
            </div>
        </div>
    )
}

