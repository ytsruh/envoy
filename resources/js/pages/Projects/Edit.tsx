import { Form, Link } from '@inertiajs/react';
import Layout from '../../components/Layout';

type Project = { id: number; name: string; description: string | null };

export default function Edit({ project }: { project: Project }) {
    return (
        <Layout>
            <div className="mx-auto max-w-lg rounded-lg border border-gray-200 bg-white p-6">
                <h1 className="mb-4 text-xl font-semibold">Edit project</h1>
                <Form action={`/projects/${project.id}`} method="put">
                    {({ errors, processing }) => (
                        <div className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium">Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    defaultValue={project.name}
                                    required
                                    className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                                />
                                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium">Description</label>
                                <textarea
                                    name="description"
                                    rows={3}
                                    defaultValue={project.description ?? ''}
                                    className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                                />
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white"
                                >
                                    Save
                                </button>
                                <Link
                                    href={`/projects/${project.id}`}
                                    className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                                >
                                    Cancel
                                </Link>
                            </div>
                        </div>
                    )}
                </Form>
            </div>
        </Layout>
    );
}
