import { useEffect, useState } from 'react'
import type { Trip } from '../types/models'
import { getJSON } from '../lib/api'
import Loading from '../components/Loading'


export default function Trips() {
    const [rows, setRows] = useState<Trip[] | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        getJSON<Trip[]>('/api/orders/trips/')
            .then(setRows)
            .catch((e) => setError(String(e)))
    }, [])

    if (!rows) return <Loading />
    if (error) return <div className="text-red-600">{error}</div>

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Trips</h1>
            <div className="overflow-x-auto rounded-lg border bg-white shadow">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-100 text-gray-700">
                        <tr>
                            <th className="px-4 py-2">ID</th>
                            <th className="px-4 py-2">Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(r => (
                            <tr key={r.id} className="border-t align-top">
                                <td className="px-4 py-2 font-medium">{r.id}</td>
                                <td className="px-4 py-2">
                                    <div className="space-y-1 text-xs text-gray-700">
                                        {Object.entries(r).map(([key, value]) => (
                                            <div key={key}>
                                                <span className="font-semibold capitalize">{key}:</span>{' '}
                                                <span>
                                                    {typeof value === 'string' || typeof value === 'number'
                                                        ? String(value)
                                                        : JSON.stringify(value)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
