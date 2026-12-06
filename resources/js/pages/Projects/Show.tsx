import { Form, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import {
    DownloadIcon,
    EyeIcon,
    EyeOffIcon,
    PencilIcon,
    PlusIcon,
    SettingsIcon,
    Trash2Icon,
    UploadIcon,
} from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

type Project = { id: number; name: string; description: string | null };
type Environment = { id: number; name: string; description: string | null };
type Variable = { id: number; environment_id: number; key: string; value: string; description: string | null };

export default function Show({
    project,
    environments,
    environment,
    variables,
    canEdit,
    canManage,
}: {
    project: Project;
    environments: Environment[];
    environment: Environment | null;
    variables: Variable[];
    canEdit: boolean;
    canManage: boolean;
}) {
    const [revealed, setRevealed] = useState<Record<number, boolean>>({});
    const [editingId, setEditingId] = useState<number | null>(null);
    const [settingsOpen, setSettingsOpen] = useState(false);

    // Reset per-environment UI state when switching environments, so dialogs
    // and inline editing never leak from one environment into the next.
    useEffect(() => {
        setSettingsOpen(false);
        setEditingId(null);
        setRevealed({});
    }, [environment?.id]);

    function toggleReveal(id: number) {
        setRevealed((prev) => ({ ...prev, [id]: !prev[id] }));
    }

    return (
        <AppLayout>
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="font-heading text-xl font-medium">{project.name}</h1>
                    {project.description && (
                        <p className="text-sm text-muted-foreground">{project.description}</p>
                    )}
                </div>
                <div className="flex gap-2">
                    {canManage && (
                        <Button variant="outline" render={<Link href={`/projects/${project.id}/edit`} />}>
                            <SettingsIcon data-icon="inline-start" />
                            Settings
                        </Button>
                    )}
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {environments.length > 0 && (
                    <Tabs
                        value={environment ? String(environment.id) : ''}
                        onValueChange={(value) => {
                            router.visit(`/projects/${project.id}?environment=${value}`);
                        }}
                    >
                        <TabsList>
                            {environments.map((env) => (
                                <TabsTrigger key={env.id} value={String(env.id)}>
                                    {env.name}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                )}
                {canEdit && (
                    <Popover>
                        <PopoverTrigger
                            render={
                                <Button variant="outline">
                                    <PlusIcon data-icon="inline-start" />
                                    Environment
                                </Button>
                            }
                        />
                        <PopoverContent align="start">
                            <Form action={`/projects/${project.id}/environments`} method="post">
                                {({ errors, processing }) => (
                                    <FieldGroup>
                                        <Field data-invalid={!!errors.name}>
                                            <FieldLabel htmlFor="env-name">Name</FieldLabel>
                                            <Input
                                                id="env-name"
                                                type="text"
                                                name="name"
                                                required
                                                placeholder="e.g. production"
                                                aria-invalid={!!errors.name}
                                            />
                                            {errors.name && <FieldError>{errors.name}</FieldError>}
                                        </Field>
                                        <Button type="submit" size="sm" disabled={processing}>
                                            {processing && <Spinner data-icon="inline-start" />}
                                            Create
                                        </Button>
                                    </FieldGroup>
                                )}
                            </Form>
                        </PopoverContent>
                    </Popover>
                )}
            </div>

            {!environment && (
                <Empty>
                    <EmptyHeader>
                        <EmptyTitle>No environment yet</EmptyTitle>
                        <EmptyDescription>
                            Create an environment to start adding variables.
                        </EmptyDescription>
                    </EmptyHeader>
                </Empty>
            )}

            {environment && (
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <CardTitle>{environment.name}</CardTitle>
                                <Badge variant="secondary">
                                    {variables.length} {variables.length === 1 ? 'variable' : 'variables'}
                                </Badge>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" render={<a href={`/environments/${environment.id}/download`} />}>
                                    <DownloadIcon data-icon="inline-start" />
                                    Download .env
                                </Button>
                                {canEdit && (
                                    <>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            render={<Link href={`/environments/${environment.id}/import`} />}
                                        >
                                            <UploadIcon data-icon="inline-start" />
                                            Import
                                        </Button>
                                        <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
                                            <Tooltip>
                                                <TooltipTrigger
                                                    render={
                                                        <DialogTrigger
                                                            render={
                                                                <Button
                                                                    variant="outline"
                                                                    size="icon-sm"
                                                                    aria-label="Environment settings"
                                                                />
                                                            }
                                                        />
                                                    }
                                                >
                                                    <SettingsIcon />
                                                </TooltipTrigger>
                                                <TooltipContent>Environment settings</TooltipContent>
                                            </Tooltip>
                                            <DialogContent>
                                                <DialogHeader>
                                                    <DialogTitle>Environment settings</DialogTitle>
                                                    <DialogDescription>
                                                        Rename {environment.name} or delete it.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <Form action={`/environments/${environment.id}`} method="put">
                                                    {({ errors, processing }) => (
                                                        <FieldGroup>
                                                            <Field data-invalid={!!errors.name}>
                                                                <FieldLabel htmlFor="environment-name">
                                                                    Name
                                                                </FieldLabel>
                                                                <Input
                                                                    id="environment-name"
                                                                    type="text"
                                                                    name="name"
                                                                    required
                                                                    defaultValue={environment.name}
                                                                    aria-invalid={!!errors.name}
                                                                />
                                                                {errors.name && (
                                                                    <FieldError>{errors.name}</FieldError>
                                                                )}
                                                            </Field>
                                                            <Field data-invalid={!!errors.description}>
                                                                <FieldLabel htmlFor="environment-description">
                                                                    Description
                                                                </FieldLabel>
                                                                <Textarea
                                                                    id="environment-description"
                                                                    name="description"
                                                                    rows={2}
                                                                    defaultValue={environment.description ?? ''}
                                                                    aria-invalid={!!errors.description}
                                                                />
                                                                {errors.description && (
                                                                    <FieldError>{errors.description}</FieldError>
                                                                )}
                                                            </Field>
                                                            <Button type="submit" disabled={processing}>
                                                                {processing && (
                                                                    <Spinner data-icon="inline-start" />
                                                                )}
                                                                Save
                                                            </Button>
                                                        </FieldGroup>
                                                    )}
                                                </Form>
                                                <Separator />
                                                <AlertDialog>
                                                    <AlertDialogTrigger
                                                        render={
                                                            <Button variant="destructive" size="sm" />
                                                        }
                                                    >
                                                        <Trash2Icon data-icon="inline-start" />
                                                        Delete environment
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent size="sm">
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>
                                                                Delete {environment.name}?
                                                            </AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                This will permanently remove the environment
                                                                and all of its variables.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                variant="destructive"
                                                                onClick={() => {
                                                                    setSettingsOpen(false);
                                                                    router.delete(
                                                                        `/environments/${environment.id}`,
                                                                    );
                                                                }}
                                                            >
                                                                Delete
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </DialogContent>
                                        </Dialog>
                                    </>
                                )}
                            </div>
                        </div>
                        {environment.description && <CardDescription>{environment.description}</CardDescription>}
                    </CardHeader>
                    <CardContent className="px-0">
                        {variables.length === 0 ? (
                            <Empty>
                                <EmptyHeader>
                                    <EmptyTitle>No variables yet</EmptyTitle>
                                    <EmptyDescription>Add your first variable below.</EmptyDescription>
                                </EmptyHeader>
                            </Empty>
                        ) : (
                            <TooltipProvider>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Key</TableHead>
                                            <TableHead>Value</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {variables.map((v) => (
                                            <TableRow key={v.id}>
                                                <TableCell className="font-mono">{v.key}</TableCell>
                                                <TableCell className="font-mono">
                                                    {editingId === v.id ? (
                                                        <Form action={`/variables/${v.id}`} method="put">
                                                            {() => (
                                                                <span className="flex items-center gap-2">
                                                                    <input type="hidden" name="key" value={v.key} />
                                                                    <Input
                                                                        type="text"
                                                                        name="value"
                                                                        defaultValue={v.value}
                                                                        required
                                                                        className="w-64 font-mono"
                                                                    />
                                                                    <Button type="submit" size="sm">
                                                                        Save
                                                                    </Button>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => setEditingId(null)}
                                                                    >
                                                                        Cancel
                                                                    </Button>
                                                                </span>
                                                            )}
                                                        </Form>
                                                    ) : revealed[v.id] ? (
                                                        <span className="break-all">{v.value}</span>
                                                    ) : (
                                                        <span className="text-muted-foreground">••••••••</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="flex items-center gap-1">
                                                        <Tooltip>
                                                            <TooltipTrigger
                                                                render={
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => toggleReveal(v.id)}
                                                                    />
                                                                }
                                                            >
                                                                {revealed[v.id] ? (
                                                                    <EyeOffIcon data-icon="inline-start" />
                                                                ) : (
                                                                    <EyeIcon data-icon="inline-start" />
                                                                )}
                                                                {revealed[v.id] ? 'Hide' : 'Reveal'}
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                {revealed[v.id] ? 'Hide value' : 'Reveal value'}
                                                            </TooltipContent>
                                                        </Tooltip>
                                                        {canEdit && editingId !== v.id && (
                                                            <Tooltip>
                                                                <TooltipTrigger
                                                                    render={
                                                                        <Button
                                                                            type="button"
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={() => setEditingId(v.id)}
                                                                        />
                                                                    }
                                                                >
                                                                    <PencilIcon data-icon="inline-start" />
                                                                    Edit
                                                                </TooltipTrigger>
                                                                <TooltipContent>Edit value</TooltipContent>
                                                            </Tooltip>
                                                        )}
                                                        {canEdit && (
                                                            <AlertDialog>
                                                                <AlertDialogTrigger
                                                                    render={
                                                                        <Button
                                                                            type="button"
                                                                            variant="destructive"
                                                                            size="sm"
                                                                        />
                                                                    }
                                                                >
                                                                    <Trash2Icon data-icon="inline-start" />
                                                                    Delete
                                                                </AlertDialogTrigger>
                                                                <AlertDialogContent size="sm">
                                                                    <AlertDialogHeader>
                                                                        <AlertDialogTitle>
                                                                            Delete {v.key}?
                                                                        </AlertDialogTitle>
                                                                        <AlertDialogDescription>
                                                                            This will permanently remove this variable
                                                                            from {environment.name}.
                                                                        </AlertDialogDescription>
                                                                    </AlertDialogHeader>
                                                                    <AlertDialogFooter>
                                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                        <AlertDialogAction
                                                                            variant="destructive"
                                                                            onClick={() =>
                                                                                router.delete(`/variables/${v.id}`)
                                                                            }
                                                                        >
                                                                            Delete
                                                                        </AlertDialogAction>
                                                                    </AlertDialogFooter>
                                                                </AlertDialogContent>
                                                            </AlertDialog>
                                                        )}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TooltipProvider>
                        )}
                    </CardContent>

                    {canEdit && (
                        <CardFooter className="border-t pt-4">
                            <Form
                                action={`/environments/${environment.id}/variables`}
                                method="post"
                                className="w-full"
                            >
                                {({ errors, processing }) => (
                                    <div className="flex flex-wrap items-start gap-2">
                                        <Field data-invalid={!!errors.key} className="w-48">
                                            <Input
                                                type="text"
                                                name="key"
                                                required
                                                placeholder="KEY"
                                                aria-invalid={!!errors.key}
                                                className="font-mono"
                                            />
                                            {errors.key && <FieldError>{errors.key}</FieldError>}
                                        </Field>
                                        <Field data-invalid={!!errors.value} className="w-64">
                                            <Input
                                                type="text"
                                                name="value"
                                                required
                                                placeholder="value"
                                                aria-invalid={!!errors.value}
                                                className="font-mono"
                                            />
                                            {errors.value && <FieldError>{errors.value}</FieldError>}
                                        </Field>
                                        <Button type="submit" disabled={processing}>
                                            {processing && <Spinner data-icon="inline-start" />}
                                            Add variable
                                        </Button>
                                    </div>
                                )}
                            </Form>
                        </CardFooter>
                    )}
                </Card>
            )}
        </AppLayout>
    );
}
