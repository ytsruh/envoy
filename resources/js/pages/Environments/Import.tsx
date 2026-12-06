import { Form } from '@inertiajs/react';
import AppLayout from '../../components/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';

type Environment = { id: number; name: string };
type Project = { id: number; name: string };

export default function Import({ environment, project }: { environment: Environment; project: Project }) {
    return (
        <AppLayout>
            <div className="mx-auto w-full max-w-2xl">
                <Card>
                    <CardHeader>
                        <CardTitle>Import into {environment.name}</CardTitle>
                        <CardDescription>Project: {project.name}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form action={`/environments/${environment.id}/import`} method="post">
                            {({ errors, processing }) => (
                                <FieldGroup>
                                    <Field data-invalid={!!errors.content}>
                                        <FieldLabel htmlFor="content">.env content</FieldLabel>
                                        <FieldDescription>
                                            Paste a .env file below. Existing keys are updated, new keys
                                            are created.
                                        </FieldDescription>
                                        <Textarea
                                            id="content"
                                            name="content"
                                            rows={14}
                                            required
                                            placeholder={'API_KEY=abc123\nDATABASE_URL="sqlite:storage/database.sqlite"'}
                                            aria-invalid={!!errors.content}
                                            className="font-mono"
                                        />
                                        {errors.content && <FieldError>{errors.content}</FieldError>}
                                    </Field>
                                    <Button type="submit" disabled={processing}>
                                        {processing && <Spinner data-icon="inline-start" />}
                                        {processing ? 'Importing...' : 'Import'}
                                    </Button>
                                </FieldGroup>
                            )}
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
