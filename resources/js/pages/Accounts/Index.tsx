import { Form, Link } from '@inertiajs/react';
import Layout from '../../components/Layout';

type Account = { id: number; name: string; slug: string };

export default function Index({ accounts }: { accounts: Account[] }) {
    return (
        <Layout>
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Accounts</h1>
            </div>
            <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4">
                <h2 className="mb-2 font-medium">New account</h2>
                <Form action="/accounts" method="post" className="flex gap-2">
                    {({ errors, processing }) => (
                        <>
                            <input
                                type="text"
                                name="name"
                                required
                                placeholder="Acme Inc"
                                className="w-64 rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                            />
                            {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white"
                            >
                                Create
                            </button>
                        </>
                    )}
                </Form>
            </div>
            <div className="grid gap-3">
                {accounts.map((a) => (
                    <Link
                        key={a.id}
                        href={`/accounts/${a.id}`}
                        className="rounded-lg border border-gray-200 bg-white p-4 hover:bg-gray-50"
                    >
                        <div className="font-medium">{a.name}</div>
                        <div className="text-sm text-gray-500">{a.slug}</div>
                    </Link>
                ))}
            </div>
        </Layout>
    );
}
