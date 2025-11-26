import { useEffect, useState } from 'react'
import type { User } from '../types/models'
import { getJSON } from '../lib/api'
import Loading from '../components/Loading'


export default function Users() {
    const [rows, setRows] = useState<User[] | null>(null)
    const [error, setError] = useState<string | null>(null)


    useEffect(() => {
        getJSON<User[]>('/api/accounts/users/')
            .then(setRows)
            .catch((e) => setError(String(e)))
    }, [])


    if (error) return <div className="rounded bg-yellow-50 p-3 text-yellow-800">{error}<br />Note: only admins may list users.</div>
    if (!rows) return <Loading />


    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Users</h1>
            <div className="overflow-x-auto rounded-lg border bg-white shadow">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-100 text-gray-700">
                        <tr>
                            <th className="px-4 py-2">ID</th>
                            <th className="px-4 py-2">Username</th>
                            <th className="px-4 py-2">Role</th>
                            <th className="px-4 py-2">Name</th>
                            <th className="px-4 py-2">Email</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(u => (
                            <tr key={u.id} className="border-t">
                                <td className="px-4 py-2">{u.id}</td>
                                <td className="px-4 py-2">{u.username}</td>
                                <td className="px-4 py-2">{u.role}</td>
                                <td className="px-4 py-2">{u.full_name || '—'}</td>
                                <td className="px-4 py-2">{u.email}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}