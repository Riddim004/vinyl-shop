import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export default function Register() {
    const navigate = useNavigate()
    const { registerUser, loading, error, user, admin } = useAuthStore()
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [fullName, setFullName] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [ageConfirmed, setAgeConfirmed] = useState(false)
    const [feePaid, setFeePaid] = useState(false)

    const disabled = useMemo(() => loading || !!user || !!admin, [loading, user, admin])

    return (
        <div className="mx-auto max-w-md space-y-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6">
                <h1 className="text-lg font-semibold">Create account</h1>
                <p className="mt-1 text-sm text-zinc-600">Retailers pay a registration fee (simulated in this prototype).</p>

                <form
                    className="mt-5 space-y-3"
                    onSubmit={(e) => {
                        e.preventDefault()
                        void registerUser({
                            username,
                            email,
                            fullName,
                            password,
                            confirmPassword,
                            ageConfirmed,
                            feePaid,
                        })
                            .then(() => navigate('/dashboard'))
                            .catch(() => { })
                    }}
                >
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Username</label>
                        <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="3-24 letters/numbers/_" />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Email</label>
                        <Input value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Full name (optional)</label>
                        <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Password</label>
                        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8+ chars, include letters and numbers" />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-zinc-700">Confirm password</label>
                        <Input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                    </div>

                    <label className="flex items-start gap-2 text-sm text-zinc-700">
                        <input
                            type="checkbox"
                            className="mt-1 h-4 w-4 rounded border-zinc-300"
                            checked={ageConfirmed}
                            onChange={(e) => setAgeConfirmed(e.target.checked)}
                        />
                        I confirm that I am 18 years old or above.
                    </label>

                    <label className="flex items-start gap-2 text-sm text-zinc-700">
                        <input
                            type="checkbox"
                            className="mt-1 h-4 w-4 rounded border-zinc-300"
                            checked={feePaid}
                            onChange={(e) => setFeePaid(e.target.checked)}
                        />
                        I have paid the retailer registration fee (prototype simulation).
                    </label>

                    {error ? <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}
                    <Button type="submit" className="w-full" disabled={disabled}>
                        Register
                    </Button>
                </form>

                <div className="mt-4 text-sm text-zinc-600">
                    Already have an account?{' '}
                    <Link to="/login" className="font-medium text-zinc-900 underline underline-offset-4">
                        Login
                    </Link>
                </div>
            </div>
        </div>
    )
}

