import { useEffect, useState } from 'react'
import type { Order } from '../types/models'
import { getJSON } from '../lib/api'
import Table from '../components/Table'
import Loading from '../components/Loading'


export default function Orders() {
    const [rows, setRows] = useState<Order[] | null>(null)
    const [error, setError] = useState<string | null>(null)


    useEffect(() => {
        getJSON<Order[]>('/api/orders/orders/')
            .then(setRows)
            .catch((e) => setError(String(e)))
    }, [])


    if (!rows) return <Loading />
    if (error) return <div className="text-red-600">{error}</div>


    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Orders</h1>
            <Table<Order>
                columns={[
                    {key: 'id', header: 'ID' },
                    {key: 'customer', header: 'Customer', render: (o) => o.customer?.full_name || o.customer?.username || '—' },
                    {key: 'fuel_type', header: 'Fuel' },
                    {key: 'quantity', header: 'Qty (L)' },
                    {key: 'tanker', header: 'Tanker', render: (o) => o.tanker?.name || '—' },
                    {key: 'compartment', header: 'Compartment', render: (o) => o.compartment?.compartment_number ?? '—' },
                    {key: 'status', header: 'Status' },
                    {key: 'delivery_status', header: 'Delivery' },
                    {key: 'order_date', header: 'Order Date' },
                ]}
                data={rows}
            />
        </div>
    )
}