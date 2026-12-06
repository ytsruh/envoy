import { Link } from '@inertiajs/react';
import Layout from '../components/Layout';

export default function Home() {
    return (
        <Layout>
            <div className="mx-auto max-w-2xl py-12 text-center">
                <h1 className="mb-4 text-4xl font-semibold">Envoy</h1>
                <p className="mb-2 text-lg text-gray-600">
                    Store and manage environment variables for all of your projects in one place.
                </p>
                <p className="mb-8 text-sm text-gray-500">
                    Organize variables by project and environment, switch between environments, and download
                    ready-to-use <code className="font-mono">.env</code> files. Every page is also a JSON API, so a CLI
                    can consume the same data.
                </p>
                <div className="flex items-center justify-center gap-3">
                    <Link href="/login" className="rounded-md bg-gray-900 px-4 py-2 text-sm text-white">
                        Log in
                    </Link>
                    <Link href="/register" className="rounded-md border border-gray-300 px-4 py-2 text-sm">
                        Create an account
                    </Link>
                </div>
            </div>
        </Layout>
    );
}
