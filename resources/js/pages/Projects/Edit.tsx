import { Form, Link, router } from '@inertiajs/react';
import { Trash2Icon } from 'lucide-react';
import AppLayout from '../../components/AppLayout';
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
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';

type Project = { id: number; name: string; description: string | null };

export default function Edit({ project }: { project: Project }) {
    return (
        <AppLayout>
            <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Edit project</CardTitle>
                        <CardDescription>Update the name or description.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form action={`/projects/${project.id}`} method="put">
                            {({ errors, processing }) => (
                                <FieldGroup>
                                    <Field data-invalid={!!errors.name}>
                                        <FieldLabel htmlFor="name">Name</FieldLabel>
                                        <Input
                                            id="name"
                                            type="text"
                                            name="name"
                                            defaultValue={project.name}
                                            required
                                            aria-invalid={!!errors.name}
                                        />
                                        {errors.name && <FieldError>{errors.name}</FieldError>}
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="description">Description</FieldLabel>
                                        <Textarea
                                            id="description"
                                            name="description"
                                            rows={3}
                                            defaultValue={project.description ?? ''}
                                        />
                                    </Field>
                                    <div className="flex gap-2">
                                        <Button type="submit" disabled={processing}>
                                            {processing && <Spinner data-icon="inline-start" />}
                                            Save
                                        </Button>
                                        <Button variant="outline" render={<Link href={`/projects/${project.id}`} />}>
                                            Cancel
                                        </Button>
                                    </div>
                                </FieldGroup>
                            )}
                        </Form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Danger zone</CardTitle>
                        <CardDescription>
                            Deleting this project permanently removes its environments and variables.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <AlertDialog>
                            <AlertDialogTrigger
                                render={
                                    <Button variant="destructive">
                                        <Trash2Icon data-icon="inline-start" />
                                        Delete project
                                    </Button>
                                }
                            />
                            <AlertDialogContent size="sm">
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Delete {project.name}?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This will permanently delete the project, its environments, and
                                        all of their variables. This cannot be undone.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                        variant="destructive"
                                        onClick={() => router.delete(`/projects/${project.id}`)}
                                    >
                                        Delete
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
