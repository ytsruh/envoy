import { Link } from '@inertiajs/react';
import { FolderKanbanIcon, PlusIcon } from 'lucide-react';
import AppLayout from '../../components/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@/components/ui/item';

type Account = { id: number; name: string; slug: string };
type Project = { id: number; account_id: number; name: string; description: string | null };

export default function Index({ accounts, projects }: { accounts: Account[]; projects: Project[] }) {
    return (
        <AppLayout>
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="font-heading text-xl font-medium">Projects</h1>
                    <p className="text-sm text-muted-foreground">All projects across your accounts.</p>
                </div>
                <Button render={<Link href="/projects/create" />}>
                    <PlusIcon data-icon="inline-start" />
                    New project
                </Button>
            </div>

            {accounts.length === 0 && (
                <Empty>
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                            <FolderKanbanIcon />
                        </EmptyMedia>
                        <EmptyTitle>No accounts yet</EmptyTitle>
                        <EmptyDescription>You don&apos;t belong to any accounts yet.</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            )}

            <div className="flex flex-col gap-6">
                {accounts.map((account) => {
                    const accountProjects = projects.filter((p) => p.account_id === account.id);
                    return (
                        <Card key={account.id}>
                            <CardHeader>
                                <CardTitle>{account.name}</CardTitle>
                                <CardDescription>
                                    {accountProjects.length} {accountProjects.length === 1 ? 'project' : 'projects'}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {accountProjects.length === 0 ? (
                                    <Empty>
                                        <EmptyHeader>
                                            <EmptyTitle>No projects yet</EmptyTitle>
                                            <EmptyDescription>
                                                Create your first project under {account.name}.
                                            </EmptyDescription>
                                        </EmptyHeader>
                                        <EmptyContent>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                render={<Link href="/projects/create" />}
                                            >
                                                <PlusIcon data-icon="inline-start" />
                                                New project
                                            </Button>
                                        </EmptyContent>
                                    </Empty>
                                ) : (
                                    <ItemGroup>
                                        {accountProjects.map((project) => (
                                            <Item key={project.id} variant="outline" render={<Link href={`/projects/${project.id}`} />}>
                                                <ItemContent>
                                                    <ItemTitle>{project.name}</ItemTitle>
                                                    {project.description && (
                                                        <ItemDescription>{project.description}</ItemDescription>
                                                    )}
                                                </ItemContent>
                                            </Item>
                                        ))}
                                    </ItemGroup>
                                )}
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </AppLayout>
    );
}
