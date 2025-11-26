import { useEffect, useState } from 'react'
import type { Compartment, Tanker } from '../types/models'
import { getJSON } from '../lib/api'
import Loading from '../components/Loading'


export default function Tankers() {
    const [tankers, setTankers] = useState<Tanker[] | null>(null)
    const [expanded, setExpanded] = useState<Record<number, Compartment[] | null>>({})
    const [loading, setLoading] = useState<Record<number, boolean>>({})


    useEffect(() => {
        getJSON<Tanker[]>('/api/tankers/tankers/').then(setTankers)
    }, [])


    async function toggle(tankerId: number) {
        if (expanded[tankerId]) {
            setExpanded(prev => ({ ...prev, [tankerId]: null }))
            return
        }
        setLoading(prev => ({ ...prev, [tankerId]: true }))
        try {
            const comps = await getJSON<Compartment[]>(`/api/tankers/compartments/?tanker=${tankerId}`)
            setExpanded(prev => ({ ...prev, [tankerId]: comps }))
        } finally {
            setLoading(prev => ({ ...prev, [tankerId]: false }))
        }
    }
    if (!tankers) return <Loading />


    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Tankers</h1>
            <div className="overflow-x-auto rounded-lg border bg-white shadow">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-100 text-gray-700">
                        <tr>
                            <th className="px-4 py-2">Name</th>
                            <th className="px-4 py-2">Driver</th>
                            <th className="px-4 py-2">Compartments</th>
                            <th className="px-4 py-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tankers.map(t => (
                            <>
                                <tr key={t.id} className="border-t hover:bg-gray-50">
                                    <td className="px-4 py-2 font-medium">{t.name}</td>
                                    <td className="px-4 py-2">{t.driver ?? '—'}</td>
                                    <td className="px-4 py-2">{t.compartment_count}</td>
                                    <td className="px-4 py-2">
                                        <button onClick={() => toggle(t.id)} className="rounded bg-blue-600 px-3 py-1 text-white hover:bg-blue-700">
                                            {expanded[t.id] ? 'Hide' : 'View'} Compartments
                                        </button>
                                    </td>
                                </tr>
                                {expanded[t.id] && (
                                    <tr>
                                        <td colSpan={4} className="bg-gray-50 p-0">
                                            {loading[t.id] ? (
                                                <div className="p-4 text-sm text-gray-600">Loading compartments…</div>
                                            ) : (
                                                <div className="p-4">
                                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                                        {expanded[t.id]!.map(c => (
                                                            <div key={c.id} className="rounded border bg-white p-3 shadow-sm">
                                                                <div className="mb-1 text-sm font-semibold">Compartment #{c.compartment_number}</div>
                                                                <div className="text-xs text-gray-600">Fuel: {c.fuel_type}</div>
                                                                <div className="text-xs text-gray-600">Capacity: {c.capacity} L</div>
                                                                <div className="text-xs text-gray-600">Filled: {c.current_filled} L</div>
                                                                <div className="mt-2 flex gap-2 text-xs">
                                                                    <Badge ok={!c.is_full} text={c.is_full ? 'Full' : 'Available'} />
                                                                    <Badge ok={!c.is_locked} text={c.is_locked ? 'Locked' : 'Free'} />
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
function Badge({ text, ok }: { text: string; ok: boolean }) {
return <span className={`rounded px-2 py-0.5 text-xs ${ok ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{text}</span>
}