import { Form, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '../../components/Layout';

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

    function toggleReveal(id: number) {
        setRevealed((prev) => ({ ...prev, [id]: !prev[id] }));
    }

    return (
        <Layout>
            <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold">{project.name}</h1>
                    {project.description && <p className="text-sm text-gray-500">{project.description}</p>}
                </div>
                <div className="flex gap-2">
                    {canManage && (
                        <Link
                            href={`/projects/${project.id}/edit`}
                            className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                        >
                            Settings
                        </Link>
                    )}
                </div>
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-2">
                {environments.map((env) => (
                    <Link
                        key={env.id}
                        href={`/projects/${project.id}?environment=${env.id}`}
                        className={`rounded-md border px-3 py-1.5 text-sm ${
                            environment?.id === env.id
                                ? 'border-gray-900 bg-gray-900 text-white'
                                : 'border-gray-300 bg-white'
                        }`}
                    >
                        {env.name}
                    </Link>
                ))}
                {canEdit && (
                    <details className="relative">
                        <summary className="cursor-pointer rounded-md border border-dashed border-gray-300 px-3 py-1.5 text-sm text-gray-600">
                            + Environment
                        </summary>
                        <Form
                            action={`/projects/${project.id}/environments`}
                            method="post"
                            className="absolute z-10 mt-2 w-64 rounded-md border border-gray-200 bg-white p-3 shadow"
                        >
                            {({ errors, processing }) => (
                                <div className="space-y-2">
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        placeholder="e.g. production"
                                        className="w-full rounded-md border border-gray-300 px-2 py-1 text-sm"
                                    />
                                    {errors.name && <p className="text-xs text-red-600">{errors.name}</p>}
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-md bg-gray-900 px-2 py-1 text-xs text-white"
                                    >
                                        Create
                                    </button>
                                </div>
                            )}
                        </Form>
                    </details>
                )}
            </div>

            {!environment && <p className="text-sm text-gray-500">Create an environment to start adding variables.</p>}

            {environment && (
                <div className="rounded-lg border border-gray-200 bg-white">
                    <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
                        <h2 className="font-medium">
                            {environment.name}
                            <span className="ml-2 text-sm font-normal text-gray-400">{variables.length} variables</span>
                        </h2>
                        <div className="flex gap-2">
                            <a
                                href={`/environments/${environment.id}/download`}
                                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                            >
                                Download .env
                            </a>
                            {canEdit && (
                                <Link
                                    href={`/environments/${environment.id}/import`}
                                    className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                                >
                                    Import
                                </Link>
                            )}
                        </div>
                    </div>

                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-gray-500">
                                <th className="px-4 py-2 font-medium">Key</th>
                                <th className="px-4 py-2 font-medium">Value</th>
                                <th className="px-4 py-2 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {variables.map((v) => (
                                <tr key={v.id} className="border-t border-gray-100">
                                    <td className="px-4 py-2 font-mono">{v.key}</td>
                                    <td className="px-4 py-2 font-mono">
                                        {editingId === v.id ? (
                                            <Form action={`/variables/${v.id}`} method="put">
                                                {() => (
                                                    <span className="flex gap-2">
                                                        <input type="hidden" name="key" value={v.key} />
                                                        <input
                                                            type="text"
                                                            name="value"
                                                            defaultValue={v.value}
                                                            required
                                                            className="w-64 rounded-md border border-gray-300 px-2 py-1 font-mono text-sm"
                                                        />
                                                        <button type="submit" className="text-gray-900 underline">
                                                            Save
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setEditingId(null)}
                                                            className="text-gray-500 underline"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </span>
                                                )}
                                            </Form>
                                        ) : revealed[v.id] ? (
                                            <span className="break-all">{v.value}</span>
                                        ) : (
                                            <span className="text-gray-400">••••••••</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-2">
                                        <span className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => toggleReveal(v.id)}
                                                className="text-gray-600 underline"
                                            >
                                                {revealed[v.id] ? 'Hide' : 'Reveal'}
                                            </button>
                                            {canEdit && editingId !== v.id && (
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingId(v.id)}
                                                    className="text-gray-600 underline"
                                                >
                                                    Edit
                                                </button>
                                            )}
                                            {canEdit && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (confirm(`Delete ${v.key}?`)) {
                                                            router.delete(`/variables/${v.id}`);
                                                        }
                                                    }}
                                                    className="text-red-600 underline"
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {variables.length === 0 && <p className="px-4 py-6 text-sm text-gray-400">No variables yet.</p>}

                    {canEdit && (
                        <div className="border-t border-gray-200 px-4 py-3">
                            <Form
                                action={`/environments/${environment.id}/variables`}
                                method="post"
                                className="flex flex-wrap items-end gap-2"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div>
                                            <input
                                                type="text"
                                                name="key"
                                                required
                                                placeholder="KEY"
                                                className="w-48 rounded-md border border-gray-300 px-2 py-1 font-mono text-sm"
                                            />
                                            {errors.key && <p className="text-xs text-red-600">{errors.key}</p>}
                                        </div>
                                        <div>
                                            <input
                                                type="text"
                                                name="value"
                                                required
                                                placeholder="value"
                                                className="w-64 rounded-md border border-gray-300 px-2 py-1 font-mono text-sm"
                                            />
                                            {errors.value && <p className="text-xs text-red-600">{errors.value}</p>}
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white"
                                        >
                                            Add variable
                                        </button>
                                    </>
                                )}
                            </Form>
                        </div>
                    )}
                </div>
            )}
        </Layout>
    );
}
