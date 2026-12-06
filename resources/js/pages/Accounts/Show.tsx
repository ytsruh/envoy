import { Form, Link } from '@inertiajs/react';
import AppLayout from '../../components/AppLayout';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Item, ItemContent, ItemGroup, ItemTitle } from '@/components/ui/item';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Spinner } from '@/components/ui/spinner';

type Account = { id: number; name: string; slug: string };
type Member = { id: number; user_id: number; role: string };
type Project = { id: number; name: string };

export default function Show({
    account,
    members,
    projects,
    canManage,
}: {
    account: Account;
    members: Member[];
    projects: Project[];
    canManage: boolean;
}) {
    return (
        <AppLayout>
            <div>
                <h1 className="font-heading text-xl font-medium">{account.name}</h1>
                <p className="text-sm text-muted-foreground">{account.slug}</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Projects</CardTitle>
                    <CardDescription>
                        {projects.length} {projects.length === 1 ? 'project' : 'projects'} in this account.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {projects.length === 0 ? (
                        <Empty>
                            <EmptyHeader>
                                <EmptyTitle>No projects yet</EmptyTitle>
                                <EmptyDescription>
                                    Projects under this account will appear here.
                                </EmptyDescription>
                            </EmptyHeader>
                        </Empty>
                    ) : (
                        <ItemGroup>
                            {projects.map((p) => (
                                <Item key={p.id} variant="outline" render={<Link href={`/projects/${p.id}`} />}>
                                    <ItemContent>
                                        <ItemTitle>{p.name}</ItemTitle>
                                    </ItemContent>
                                </Item>
                            ))}
                        </ItemGroup>
                    )}
                </CardContent>
            </Card>

            {canManage && (
                <>
                    <Card>
                        <CardHeader>
                            <CardTitle>Members</CardTitle>
                            <CardDescription>{members.length} members with access.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ItemGroup>
                                {members.map((m) => (
                                    <Item key={m.id} variant="muted" size="sm">
                                        <Avatar size="sm">
                                            <AvatarFallback>{String(m.user_id).slice(0, 2)}</AvatarFallback>
                                        </Avatar>
                                        <ItemContent>
                                            <ItemTitle>User #{m.user_id}</ItemTitle>
                                        </ItemContent>
                                        <Badge variant="secondary" className="ml-auto">
                                            {m.role}
                                        </Badge>
                                    </Item>
                                ))}
                            </ItemGroup>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Invite by email</CardTitle>
                            <CardDescription>Add a teammate to this account.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Form action={`/accounts/${account.id}/members`} method="post">
                                {({ errors, processing }) => (
                                    <FieldGroup>
                                        <div className="flex flex-wrap items-start gap-2">
                                            <Field data-invalid={!!errors.email} className="w-64">
                                                <Input
                                                    type="email"
                                                    name="email"
                                                    required
                                                    placeholder="teammate@example.com"
                                                    aria-invalid={!!errors.email}
                                                />
                                                {errors.email && <FieldError>{errors.email}</FieldError>}
                                            </Field>
                                            <Field className="w-32">
                                                <FieldLabel htmlFor="role" className="sr-only">
                                                    Role
                                                </FieldLabel>
                                                <NativeSelect id="role" name="role" defaultValue="viewer">
                                                    <NativeSelectOption value="viewer">viewer</NativeSelectOption>
                                                    <NativeSelectOption value="editor">editor</NativeSelectOption>
                                                    <NativeSelectOption value="owner">owner</NativeSelectOption>
                                                </NativeSelect>
                                            </Field>
                                            <Button type="submit" disabled={processing}>
                                                {processing && <Spinner data-icon="inline-start" />}
                                                Add
                                            </Button>
                                        </div>
                                        {errors.email && typeof errors.email === 'string' && (
                                            <FieldError>{errors.email}</FieldError>
                                        )}
                                    </FieldGroup>
                                )}
                            </Form>
                        </CardContent>
                    </Card>
                </>
            )}
        </AppLayout>
    );
}
