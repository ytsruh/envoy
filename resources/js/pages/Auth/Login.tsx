import { Form } from '@inertiajs/react';
import MarketingLayout from '../../components/MarketingLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';

export default function Login() {
    return (
        <MarketingLayout>
            <div className="mx-auto w-full max-w-md">
                <Card>
                    <CardHeader>
                        <CardTitle>Log in</CardTitle>
                        <CardDescription>Welcome back to Envy.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form action="/login" method="post">
                            {({ errors, processing }) => (
                                <FieldGroup>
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
                                            autoComplete="current-password"
                                            aria-invalid={!!errors.password}
                                        />
                                        {errors.password && <FieldError>{errors.password}</FieldError>}
                                    </Field>
                                    <Button type="submit" disabled={processing}>
                                        {processing && <Spinner data-icon="inline-start" />}
                                        {processing ? 'Logging in...' : 'Log in'}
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
