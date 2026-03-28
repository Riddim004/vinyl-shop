import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LogOut, Search, Shield, User } from 'lucide-react'
import { useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { useAuthStore } from '@/stores/authStore'

function NavItem({ to, children }: { to: string; children: React.ReactNode }) {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                cn(
                    'rounded-md px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900',
                    isActive && 'bg-zinc-100 text-zinc-900',
                )
            }
        >
            {children}
        </NavLink>
    )
}

export default function AppShell() {
    const navigate = useNavigate()
    const { user, admin, refresh, logout, loading } = useAuthStore()

    useEffect(() => {
        void refresh()
    }, [refresh])

    return (
        <div className="min-h-dvh bg-zinc-50 text-zinc-900">
            <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/80 backdrop-blur">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
                    <Link to="/" className="flex items-center gap-2 font-semibold">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-zinc-900 text-white">
                            <Search className="h-4 w-4" />
                        </span>
                        <div className="leading-tight">
                            <div>musicOnline.com</div>
                            <div className="text-xs font-normal text-zinc-500">Vinyl marketplace prototype</div>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-1 md:flex">
                        <NavItem to="/">Home</NavItem>
                        <NavItem to="/search">Search</NavItem>
                        <NavItem to="/dashboard">Dashboard</NavItem>
                        <NavItem to="/admin">Admin</NavItem>
                    </nav>

                    <div className="flex items-center gap-2">
                        {admin ? (
                            <div className="hidden items-center gap-2 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm md:flex">
                                <Shield className="h-4 w-4 text-zinc-600" />
                                <span className="text-zinc-700">Admin</span>
                            </div>
                        ) : user ? (
                            <div className="hidden items-center gap-2 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm md:flex">
                                <User className="h-4 w-4 text-zinc-600" />
                                <span className="max-w-40 truncate text-zinc-700">{user.username}</span>
                            </div>
                        ) : null}

                        {!user && !admin ? (
                            <>
                                <Button variant="secondary" onClick={() => navigate('/login')} disabled={loading}>
                                    Login
                                </Button>
                                <Button onClick={() => navigate('/register')} disabled={loading}>
                                    Register
                                </Button>
                            </>
                        ) : (
                            <Button
                                variant="secondary"
                                onClick={() => {
                                    void logout()
                                }}
                                disabled={loading}
                            >
                                <LogOut className="h-4 w-4" />
                                Logout
                            </Button>
                        )}
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-6">
                <Outlet />
            </main>

            <footer className="border-t border-zinc-200 bg-white">
                <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-zinc-500">
                    Prototype only. No real payments or sales are processed.
                </div>
            </footer>
        </div>
    )
}

