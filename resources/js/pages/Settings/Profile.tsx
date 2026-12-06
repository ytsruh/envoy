import { Form, Link } from '@inertiajs/react';
import AppLayout from '../../components/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field,  FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

type User = { id: number; name: string; email: string };

export default function Profile({ user }: { user: User }) {
    return (
        <AppLayout>
            <div>
                <h1 className="font-heading text-xl font-medium">Profile</h1>
                <p className="text-sm text-muted-foreground">Update your personal details.</p>
            </div>

            <div className="mx-auto w-full max-w-lg">
                <Card>
                    <CardHeader>
                        <CardTitle>Personal details</CardTitle>
                        <CardDescription>
                            This name and email identify you across your accounts.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form action="/settings/profile" method="put">
                            {({ errors, processing }) => (
                                <FieldGroup>
                                    <Field data-invalid={!!errors.name}>
                                        <FieldLabel htmlFor="name">Name</FieldLabel>
                                        <Input
                                            id="name"
                                            type="text"
                                            name="name"
                                            required
                                            defaultValue={user.name}
                                            autoComplete="name"
                                            aria-invalid={!!errors.name}
                                        />
                                        {errors.name && <FieldError>{errors.name}</FieldError>}
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="email">Email</FieldLabel>
                                        <Input
                                            id="email"
                                            type="email"
                                            defaultValue={user.email}
                                            disabled
                                        />
                                    </Field>
                                    <div className="flex gap-2">
                                        <Button type="submit" disabled={processing}>
                                            {processing && <Spinner data-icon="inline-start" />}
                                            Save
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
