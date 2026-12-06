import { Form } from '@inertiajs/react';
import Layout from '../../components/Layout';

export default function Register() {
    return (
        <Layout>
            <div className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-6">
                <h1 className="mb-4 text-xl font-semibold">Create an account</h1>
                <Form action="/register" method="post">
                    {({ errors, processing }) => (
                        <div className="space-y-4">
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
                                <label className="mb-1 block text-sm font-medium">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    required
                                    className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                                />
                                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium">Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    required
                                    className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                                />
                                {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-sm font-medium">Confirm password</label>
                                <input
                                    type="password"
                                    name="password_confirmation"
                                    required
                                    className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white hover:bg-gray-700"
                            >
                                {processing ? 'Creating...' : 'Register'}
                            </button>
                        </div>
                    )}
                </Form>
            </div>
        </Layout>
    );
}
