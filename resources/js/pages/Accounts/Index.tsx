import { Form, Link } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';
import AppLayout from '../../components/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@/components/ui/item';
import { Spinner } from '@/components/ui/spinner';

type Account = { id: number; name: string; slug: string };

export default function Index({ accounts }: { accounts: Account[] }) {
    return (
        <AppLayout>
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="font-heading text-xl font-medium">Accounts</h1>
                    <p className="text-sm text-muted-foreground">Teams that own projects.</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>New account</CardTitle>
                    <CardDescription>Create a team to group projects.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form action="/accounts" method="post">
                        {({ errors, processing }) => (
                            <div className="flex flex-wrap items-start gap-2">
                                <Field data-invalid={!!errors.name} className="w-64">
                                    <Input
                                        type="text"
                                        name="name"
                                        required
                                        placeholder="Acme Inc"
                                        aria-invalid={!!errors.name}
                                    />
                                    {errors.name && <FieldError>{errors.name}</FieldError>}
                                </Field>
                                <Button type="submit" disabled={processing}>
                                    {processing && <Spinner data-icon="inline-start" />}
                                    <PlusIcon data-icon="inline-start" />
                                    Create
                                </Button>
                            </div>
                        )}
                    </Form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Your accounts</CardTitle>
                    <CardDescription>
                        {accounts.length} {accounts.length === 1 ? 'account' : 'accounts'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ItemGroup>
                        {accounts.map((a) => (
                            <Item key={a.id} variant="outline" render={<Link href={`/accounts/${a.id}`} />}>
                                <ItemContent>
                                    <ItemTitle>{a.name}</ItemTitle>
                                    <ItemDescription>{a.slug}</ItemDescription>
                                </ItemContent>
                            </Item>
                        ))}
                    </ItemGroup>
                </CardContent>
            </Card>
        </AppLayout>
    );
}
