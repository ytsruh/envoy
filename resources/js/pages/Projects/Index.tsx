import { Link } from '@inertiajs/react';
import Layout from '../../components/Layout';

type Account = { id: number; name: string; slug: string };
type Project = { id: number; account_id: number; name: string; description: string | null };

export default function Index({ accounts, projects }: { accounts: Account[]; projects: Project[] }) {
    return (
        <Layout>
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Projects</h1>
                <Link href="/projects/create" className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white">
                    New project
                </Link>
            </div>
            {accounts.map((account) => (
                <section key={account.id} className="mb-8">
                    <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">{account.name}</h2>
                    <div className="grid gap-3">
                        {projects
                            .filter((p) => p.account_id === account.id)
                            .map((project) => (
                                <Link
                                    key={project.id}
                                    href={`/projects/${project.id}`}
                                    className="rounded-lg border border-gray-200 bg-white p-4 hover:bg-gray-50"
                                >
                                    <div className="font-medium">{project.name}</div>
                                    {project.description && (
                                        <div className="text-sm text-gray-500">{project.description}</div>
                                    )}
                                </Link>
                            ))}
                        {projects.filter((p) => p.account_id === account.id).length === 0 && (
                            <p className="text-sm text-gray-400">No projects yet.</p>
                        )}
                    </div>
                </section>
            ))}
            {accounts.length === 0 && <p className="text-sm text-gray-500">You don't belong to any accounts yet.</p>}
        </Layout>
    );
}
