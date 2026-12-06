import { Form, Link } from '@inertiajs/react';
import Layout from '../../components/Layout';

type Account = { id: number; name: string; slug: string };
type Member = { id: number; user_id: number; role: string };
type Project = { id: number; name: string };

export default function Show({
    account,
    members,
    projects,
    canManage,
}: {
    account: Account;
    members: Member[];
    projects: Project[];
    canManage: boolean;
}) {
    return (
        <Layout>
            <h1 className="mb-1 text-2xl font-semibold">{account.name}</h1>
            <p className="mb-6 text-sm text-gray-500">{account.slug}</p>

            <h2 className="mb-2 font-medium">Projects</h2>
            <div className="mb-8 grid gap-2">
                {projects.map((p) => (
                    <Link
                        key={p.id}
                        href={`/projects/${p.id}`}
                        className="rounded-lg border border-gray-200 bg-white p-3 hover:bg-gray-50"
                    >
                        {p.name}
                    </Link>
                ))}
                {projects.length === 0 && <p className="text-sm text-gray-400">No projects yet.</p>}
            </div>

            {canManage && (
                <>
                    <h2 className="mb-2 font-medium">Members</h2>
                    <ul className="mb-4 space-y-2">
                        {members.map((m) => (
                            <li
                                key={m.id}
                                className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"
                            >
                                <span>
                                    User #{m.user_id} — {m.role}
                                </span>
                            </li>
                        ))}
                    </ul>
                    <div className="rounded-lg border border-gray-200 bg-white p-4">
                        <h3 className="mb-2 text-sm font-medium">Invite by email</h3>
                        <Form action={`/accounts/${account.id}/members`} method="post" className="flex flex-wrap gap-2">
                            {({ errors, processing }) => (
                                <>
                                    <input
                                        type="email"
                                        name="email"
                                        required
                                        placeholder="teammate@example.com"
                                        className="w-64 rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                                    />
                                    <select
                                        name="role"
                                        className="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                                    >
                                        <option value="viewer">viewer</option>
                                        <option value="editor">editor</option>
                                        <option value="owner">owner</option>
                                    </select>
                                    {errors.email && <p className="w-full text-sm text-red-600">{errors.email}</p>}
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white"
                                    >
                                        Add
                                    </button>
                                </>
                            )}
                        </Form>
                    </div>
                </>
            )}
        </Layout>
    );
}
