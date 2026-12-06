import { Form } from '@inertiajs/react';
import MarketingLayout from '../../components/MarketingLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

export default function Register() {
    return (
        <MarketingLayout>
            <div className="mx-auto w-full max-w-md">
                <Card>
                    <CardHeader>
                        <CardTitle>Create an account</CardTitle>
                        <CardDescription>Get started with Envy in seconds.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form action="/register" method="post">
                            {({ errors, processing }) => (
                                <FieldGroup>
                                    <Field data-invalid={!!errors.name}>
                                        <FieldLabel htmlFor="name">Name</FieldLabel>
                                        <Input
                                            id="name"
                                            type="text"
                                            name="name"
                                            required
                                            autoComplete="name"
                                            aria-invalid={!!errors.name}
                                        />
                                        {errors.name && <FieldError>{errors.name}</FieldError>}
                                    </Field>
                                    <Field data-invalid={!!errors.email}>
                                        <FieldLabel htmlFor="email">Email</FieldLabel>
                                        <Input
                                            id="email"
                                            type="email"
                                            name="email"
                                            required
                                            autoComplete="email"
                                            aria-invalid={!!errors.email}
                                        />
                                        {errors.email && <FieldError>{errors.email}</FieldError>}
                                    </Field>
                                    <Field data-invalid={!!errors.password}>
                                        <FieldLabel htmlFor="password">Password</FieldLabel>
                                        <Input
                                            id="password"
                                            type="password"
                                            name="password"
                                            required
                                            autoComplete="new-password"
                                            aria-invalid={!!errors.password}
                                        />
                                        {errors.password && <FieldError>{errors.password}</FieldError>}
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="password_confirmation">Confirm password</FieldLabel>
                                        <Input
                                            id="password_confirmation"
                                            type="password"
                                            name="password_confirmation"
                                            required
                                            autoComplete="new-password"
                                        />
                                    </Field>
                                    <Button type="submit" disabled={processing}>
                                        {processing && <Spinner data-icon="inline-start" />}
                                        {processing ? 'Creating...' : 'Register'}
                                    </Button>
                                </FieldGroup>
                            )}
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </MarketingLayout>
    );
}
