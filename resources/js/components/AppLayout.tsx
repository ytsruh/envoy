import { Link, router, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { FolderKanbanIcon, KeyRoundIcon, LockIcon, LogOutIcon, UserRoundIcon, UsersIcon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import ModeToggle from './ModeToggle';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import { CircleCheckIcon } from 'lucide-react';

type AuthUser = { id: number; name: string; email: string } | null;

function initials(name: string, email: string) {
    const source = name.trim() || email;
    const parts = source.split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return source.slice(0, 2).toUpperCase();
}

function sectionFromUrl(url: string): string {
    if (url.startsWith('/accounts')) return 'Accounts';
    if (url.startsWith('/settings/tokens')) return 'API Tokens';
    if (url.startsWith('/settings/profile')) return 'Profile';
    if (url.startsWith('/projects')) return 'Projects';
    if (url.startsWith('/environments')) return 'Environments';
    return 'Overview';
}

export default function AppLayout({ children }: { children: ReactNode }) {
    const page = usePage<{ auth?: { user?: AuthUser }; flash?: { toast?: unknown } }>();
    const user = page.props.auth?.user ?? null;
    const flash = page.props.flash;
    const toastMessage = typeof flash?.toast === 'string' ? flash.toast : null;
    const url = page.url;
    const section = sectionFromUrl(url);

    return (
        <SidebarProvider>
            <Sidebar variant="inset">
                <SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                size="lg"
                                render={<Link href={user ? '/projects' : '/'} />}
                            >
                                <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                    <LockIcon data-icon="inline-start" />
                                </span>
                                <span className="font-heading font-medium">Envy</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarHeader>
                <SidebarContent>
                    {user && (
                        <SidebarGroup>
                            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
                            <SidebarGroupContent>
                                <SidebarMenu>
                                    <SidebarMenuItem>
                                        <SidebarMenuButton
                                            isActive={url.startsWith('/projects')}
                                            tooltip="Projects"
                                            render={<Link href="/projects" />}
                                        >
                                            <FolderKanbanIcon data-icon="inline-start" />
                                            <span>Projects</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                    <SidebarMenuItem>
                                        <SidebarMenuButton
                                            isActive={url.startsWith('/accounts')}
                                            tooltip="Accounts"
                                            render={<Link href="/accounts" />}
                                        >
                                            <UsersIcon data-icon="inline-start" />
                                            <span>Accounts</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                    <SidebarMenuItem>
                                        <SidebarMenuButton
                                            isActive={url.startsWith('/settings/tokens')}
                                            tooltip="API Tokens"
                                            render={<Link href="/settings/tokens" />}
                                        >
                                            <KeyRoundIcon data-icon="inline-start" />
                                            <span>API Tokens</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>
                    )}
                </SidebarContent>
                <SidebarFooter>
                    {user ? (
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        render={
                                            <Button
                                                variant="ghost"
                                                className="h-auto w-full justify-start gap-2 p-2"
                                            />
                                        }
                                    >
                                        <Avatar size="sm">
                                            <AvatarFallback>{initials(user.name, user.email)}</AvatarFallback>
                                        </Avatar>
                                        <div className="w-full flex flex-col leading-none">
                                            <span className="truncate font-medium">{user.name}</span>
                                            <span className="truncate text-xs text-muted-foreground">
                                                {user.email}
                                            </span>
                                        </div>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="start" side="top">
                                        <DropdownMenuGroup>
                                            <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem render={<Link href="/settings/profile" />}>
                                                <UserRoundIcon />
                                                <span>Profile</span>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                variant="destructive"
                                                onClick={() => router.post('/logout')}
                                            >
                                                <LogOutIcon />
                                                <span>Log out</span>
                                            </DropdownMenuItem>
                                        </DropdownMenuGroup>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    ) : null}
                </SidebarFooter>
            </Sidebar>
            <SidebarInset>
                <header className="flex items-center gap-2 border-b px-4 py-2.5">
                    <SidebarTrigger />
                    <Separator orientation="vertical" className="h-4" />
                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbLink render={<Link href={user ? '/projects' : '/'} />}>
                                    Envy
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <BreadcrumbPage>{section}</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                    <div className="ml-auto flex items-center gap-1">
                        <ModeToggle />
                    </div>
                </header>
                <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
                    {toastMessage && (
                        <Alert role="status">
                            <CircleCheckIcon />
                            <AlertDescription>{toastMessage}</AlertDescription>
                        </Alert>
                    )}
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
