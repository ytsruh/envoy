import { Form } from '@inertiajs/react';
import Layout from '../../components/Layout';

type Environment = { id: number; name: string };
type Project = { id: number; name: string };

export default function Import({ environment, project }: { environment: Environment; project: Project }) {
    return (
        <Layout>
            <div className="mx-auto max-w-2xl rounded-lg border border-gray-200 bg-white p-6">
                <h1 className="mb-1 text-xl font-semibold">Import into {environment.name}</h1>
                <p className="mb-4 text-sm text-gray-500">
                    Paste a .env file below. Existing keys are updated, new keys are created. Project: {project.name}
                </p>
                <Form action={`/environments/${environment.id}/import`} method="post">
                    {({ errors, processing }) => (
                        <div className="space-y-4">
                            <textarea
                                name="content"
                                rows={14}
                                required
                                placeholder={'API_KEY=abc123\nDATABASE_URL="sqlite:storage/database.sqlite"'}
                                className="w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-sm"
                            />
                            {errors.content && <p className="text-sm text-red-600">{errors.content}</p>}
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white"
                            >
                                {processing ? 'Importing...' : 'Import'}
                            </button>
                        </div>
                    )}
                </Form>
            </div>
        </Layout>
    );
}
