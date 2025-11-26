import { type FormEvent, useState } from 'react'
import { useAuth } from '../hooks/useAuth'


export default function Login() {
const { login } = useAuth();
const [username, setUsername] = useState('');
const [password, setPassword] = useState('');
const [error, setError] = useState<string | null>(null);
const [loading, setLoading] = useState(false);


async function onSubmit(e: FormEvent) {
e.preventDefault();
try {
setLoading(true);
setError(null);
await login(username, password);
window.location.href = '/';
} catch (err: any) {
setError('Invalid username or password');
} finally {
setLoading(false);
}
}


return (
<div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
<form onSubmit={onSubmit} className="w-full max-w-sm rounded-lg bg-white p-6 shadow">
<h1 className="mb-4 text-center text-2xl font-bold">Admin Login</h1>
{error && <div className="mb-3 rounded bg-red-50 p-2 text-sm text-red-700">{error}</div>}
<label className="mb-2 block text-sm font-medium">Username</label>
<input value={username} onChange={(e) => setUsername(e.target.value)} className="mb-4 w-full rounded border px-3 py-2" />
<label className="mb-2 block text-sm font-medium">Password</label>
<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mb-4 w-full rounded border px-3 py-2" />
<button disabled={loading} className="w-full rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{loading ? 'Signing in…' : 'Sign In'}</button>
</form>
</div>
)
}