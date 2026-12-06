import { Form } from '@inertiajs/react';
import Layout from '../../../components/Layout';

type Token = { id: number; name: string; last_used_at: string | null; created_at: string };

export default function Index({ tokens, plainTextToken }: { tokens: Token[]; plainTextToken: string | null }) {
    return (
        <Layout>
            <h1 className="mb-4 text-2xl font-semibold">API Tokens</h1>
            <p className="mb-4 text-sm text-gray-500">
                Use these with <code className="font-mono">Authorization: Bearer &lt;token&gt;</code> against{' '}
                <code className="font-mono">/api/*</code> for your future CLI.
            </p>

            {plainTextToken && (
                <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-4">
                    <p className="mb-1 text-sm font-medium">Copy your new token — it won't be shown again:</p>
                    <code className="block break-all rounded bg-white p-2 font-mono text-sm">{plainTextToken}</code>
                </div>
            )}

            <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4">
                <Form action="/settings/tokens" method="post" className="flex gap-2">
                    {({ errors, processing }) => (
                        <>
                            <input
                                type="text"
                                name="name"
                                required
                                placeholder="e.g. laptop CLI"
                                className="w-64 rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                            />
                            {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white"
                            >
                                Create token
                            </button>
                        </>
                    )}
                </Form>
            </div>

            <ul className="space-y-2">
                {tokens.map((t) => (
                    <li
                        key={t.id}
                        className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm"
                    >
                        <span>
                            <span className="font-medium">{t.name}</span>
                            <span className="ml-2 text-gray-400">
                                {t.last_used_at ? `last used ${t.last_used_at}` : 'never used'}
                            </span>
                        </span>
                        <Form action={`/settings/tokens/${t.id}`} method="delete">
                            {() => (
                                <button type="submit" className="text-red-600 underline">
                                    Revoke
                                </button>
                            )}
                        </Form>
                    </li>
                ))}
                {tokens.length === 0 && <p className="text-sm text-gray-400">No tokens yet.</p>}
            </ul>
        </Layout>
    );
}
