import { Form, Link } from '@inertiajs/react';
import Layout from '../../components/Layout';

type Account = { id: number; name: string };

export default function Create({ accounts }: { accounts: Account[] }) {
    return (
        <Layout>
            <div className="mx-auto max-w-lg rounded-lg border border-gray-200 bg-white p-6">
                <h1 className="mb-4 text-xl font-semibold">New project</h1>
                <Form action="/projects" method="post">
                    {({ errors, processing }) => (
                        <div className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium">Account</label>
                                <select
                                    name="account_id"
                                    required
                                    className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                                >
                                    {accounts.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.account_id && <p className="mt-1 text-sm text-red-600">{errors.account_id}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium">Name</label>
                                <input
                                    type="text"
                                    name="name"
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
                                    className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                                />
                                {errors.description && (
                                    <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                                )}
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white"
                                >
                                    Create
                                </button>
                                <Link
                                    href="/projects"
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
