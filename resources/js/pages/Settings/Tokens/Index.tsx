import { Form, router } from '@inertiajs/react';
import { format, formatDistanceToNow } from 'date-fns';
import { KeyRoundIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import AppLayout from '../../../components/AppLayout';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@/components/ui/item';
import { Spinner } from '@/components/ui/spinner';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

type Token = { id: number; name: string; last_used_at: string | null; created_at: string };

function formatCreated(value: string) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return format(date, 'PP');
}

function formatLastUsed(value: string | null) {
    if (!value) return 'never used';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return `last used ${value}`;
    return `last used ${formatDistanceToNow(date, { addSuffix: true })}`;
}

export default function Index({ tokens, plainTextToken }: { tokens: Token[]; plainTextToken: string | null }) {
    return (
        <AppLayout>
            <div>
                <h1 className="font-heading text-xl font-medium">API Tokens</h1>
                <p className="text-sm text-muted-foreground">
                    Use these with <code className="font-mono">Authorization: Bearer &lt;token&gt;</code>{' '}
                    against <code className="font-mono">/api/*</code> for your future CLI.
                </p>
            </div>

            {plainTextToken && (
                <Alert>
                    <KeyRoundIcon />
                    <AlertTitle>Copy your new token — it won&apos;t be shown again:</AlertTitle>
                    <AlertDescription className="mt-1 block break-all rounded bg-muted p-2 font-mono text-foreground">
                        {plainTextToken}
                    </AlertDescription>
                </Alert>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Create token</CardTitle>
                    <CardDescription>Name it after where you&apos;ll use it.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form action="/settings/tokens" method="post">
                        {({ errors, processing }) => (
                            <div className="flex flex-wrap items-start gap-2">
                                <Field data-invalid={!!errors.name} className="w-64">
                                    <Input
                                        type="text"
                                        name="name"
                                        required
                                        placeholder="e.g. laptop CLI"
                                        aria-invalid={!!errors.name}
                                    />
                                    {errors.name && <FieldError>{errors.name}</FieldError>}
                                </Field>
                                <Button type="submit" disabled={processing}>
                                    {processing && <Spinner data-icon="inline-start" />}
                                    <PlusIcon data-icon="inline-start" />
                                    Create token
                                </Button>
                            </div>
                        )}
                    </Form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Your tokens</CardTitle>
                    <CardDescription>
                        {tokens.length} {tokens.length === 1 ? 'token' : 'tokens'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {tokens.length === 0 ? (
                        <Empty>
                            <EmptyHeader>
                                <EmptyMedia variant="icon">
                                    <KeyRoundIcon />
                                </EmptyMedia>
                                <EmptyTitle>No tokens yet</EmptyTitle>
                                <EmptyDescription>Create one above to get started.</EmptyDescription>
                            </EmptyHeader>
                        </Empty>
                    ) : (
                        <ItemGroup>
                            {tokens.map((t) => (
                                <Item key={t.id} variant="outline" size="sm">
                                    <ItemContent>
                                        <ItemTitle>{t.name}</ItemTitle>
                                        <ItemDescription>{formatLastUsed(t.last_used_at)}</ItemDescription>
                                    </ItemContent>
                                    <ItemActions className="ml-auto">
                                        <Badge variant="secondary">created {formatCreated(t.created_at)}</Badge>
                                        <AlertDialog>
                                            <AlertDialogTrigger
                                                render={
                                                    <Button variant="destructive" size="sm" />
                                                }
                                            >
                                                <Trash2Icon data-icon="inline-start" />
                                                Revoke
                                            </AlertDialogTrigger>
                                            <AlertDialogContent size="sm">
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Revoke {t.name}?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        This will immediately invalidate this token.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction
                                                        variant="destructive"
                                                        onClick={() =>
                                                            router.delete(`/settings/tokens/${t.id}`)
                                                        }
                                                    >
                                                        Revoke
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </ItemActions>
                                </Item>
                            ))}
                        </ItemGroup>
                    )}
                </CardContent>
            </Card>
        </AppLayout>
    );
}
