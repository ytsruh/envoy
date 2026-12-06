import { Form, Link } from '@inertiajs/react';
import AppLayout from '../../components/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';

type Account = { id: number; name: string };

export default function Create({ accounts }: { accounts: Account[] }) {
    return (
        <AppLayout>
            <div className="mx-auto w-full max-w-lg">
                <Card>
                    <CardHeader>
                        <CardTitle>New project</CardTitle>
                        <CardDescription>Create a project under one of your accounts.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form action="/projects" method="post">
                            {({ errors, processing }) => (
                                <FieldGroup>
                                    <Field data-invalid={!!errors.account_id}>
                                        <FieldLabel htmlFor="account_id">Account</FieldLabel>
                                        <NativeSelect
                                            id="account_id"
                                            name="account_id"
                                            required
                                            aria-invalid={!!errors.account_id}
                                        >
                                            {accounts.map((a) => (
                                                <NativeSelectOption key={a.id} value={String(a.id)}>
                                                    {a.name}
                                                </NativeSelectOption>
                                            ))}
                                        </NativeSelect>
                                        {errors.account_id && <FieldError>{errors.account_id}</FieldError>}
                                    </Field>
                                    <Field data-invalid={!!errors.name}>
                                        <FieldLabel htmlFor="name">Name</FieldLabel>
                                        <Input id="name" type="text" name="name" required aria-invalid={!!errors.name} />
                                        {errors.name && <FieldError>{errors.name}</FieldError>}
                                    </Field>
                                    <Field data-invalid={!!errors.description}>
                                        <FieldLabel htmlFor="description">Description</FieldLabel>
                                        <Textarea
                                            id="description"
                                            name="description"
                                            rows={3}
                                            aria-invalid={!!errors.description}
                                        />
                                        {errors.description && <FieldError>{errors.description}</FieldError>}
                                    </Field>
                                    <div className="flex gap-2">
                                        <Button type="submit" disabled={processing}>
                                            {processing && <Spinner data-icon="inline-start" />}
                                            Create
                                        </Button>
                                        <Button variant="outline" render={<Link href="/projects" />}>
                                            Cancel
                                        </Button>
                                    </div>
                                </FieldGroup>
                            )}
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
