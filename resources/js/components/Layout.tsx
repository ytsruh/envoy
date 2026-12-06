import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

type AuthUser = { id: number; name: string; email: string } | null;

export default function Layout({ children }: { children: ReactNode }) {
    const page = usePage<{ auth?: { user?: AuthUser }; flash?: { toast?: unknown } }>();
    const user = page.props.auth?.user ?? null;
    const flash = page.props.flash;
    const toast = typeof flash?.toast === 'string' ? flash.toast : null;

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900">
            <header className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
                    <nav className="flex items-center gap-4">
                        <Link href="/projects" className="font-semibold">
                            Envoy
                        </Link>
                        {user && (
                            <>
                                <Link href="/projects" className="text-sm text-gray-700 hover:underline">
                                    Projects
                                </Link>
                                <Link href="/accounts" className="text-sm text-gray-700 hover:underline">
                                    Accounts
                                </Link>
                                <Link href="/settings/tokens" className="text-sm text-gray-700 hover:underline">
                                    API Tokens
                                </Link>
                            </>
                        )}
                    </nav>
                    <div className="flex items-center gap-3 text-sm">
                        {user ? (
                            <>
                                <span className="text-gray-500">{user.email}</span>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="text-gray-700 hover:underline"
                                >
                                    Log out
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className="text-gray-700 hover:underline">
                                    Log in
                                </Link>
                                <Link href="/register" className="text-gray-700 hover:underline">
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>
            <main className="mx-auto max-w-5xl px-4 py-8">
                {toast && (
                    <div
                        role="status"
                        className="mb-4 rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
                    >
                        {toast}
                    </div>
                )}
                {children}
            </main>
        </div>
    );
}
