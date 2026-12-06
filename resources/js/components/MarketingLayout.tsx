import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { CircleCheckIcon, LockIcon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import ModeToggle from './ModeToggle';

type AuthUser = { id: number; name: string; email: string } | null;

export default function MarketingLayout({ children }: { children: ReactNode }) {
    const page = usePage<{ auth?: { user?: AuthUser }; flash?: { toast?: unknown } }>();
    const user = page.props.auth?.user ?? null;
    const flash = page.props.flash;
    const toastMessage = typeof flash?.toast === 'string' ? flash.toast : null;

    return (
        <div className="flex min-h-svh flex-col bg-background text-foreground">
            <header className="flex items-center gap-2 border-b px-4 py-2.5">
                <Button variant="ghost" render={<Link href={user ? '/projects' : '/'} />}>
                    <LockIcon data-icon="inline-start" />
                    Envoy
                </Button>
                <div className="ml-auto flex items-center gap-1">
                    {user ? (
                        <Button render={<Link href="/projects" />}>Open app</Button>
                    ) : (
                        <>
                            <Button variant="ghost" render={<Link href="/login" />}>
                                Log in
                            </Button>
                            <Button render={<Link href="/register" />}>Create an account</Button>
                        </>
                    )}
                    <ModeToggle />
                </div>
            </header>
            <main className="flex flex-1 flex-col gap-4 p-4 md:p-6">
                {toastMessage && (
                    <Alert role="status">
                        <CircleCheckIcon />
                        <AlertDescription>{toastMessage}</AlertDescription>
                    </Alert>
                )}
                {children}
            </main>
            <footer>
                <Separator />
                <p className="px-4 py-4 text-center text-xs text-muted-foreground">
                    Envoy — Environment variables, organized.
                </p>
            </footer>
        </div>
    );
}
