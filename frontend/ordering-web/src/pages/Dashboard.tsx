import { useEffect, useState } from 'react'
import type { Order, Tanker } from '../types/models'
import { getJSON, postJSON } from '../lib/api'
import Loading from '../components/Loading'
import { useAuth } from '../hooks/useAuth'

// ----- Helper to check if a button/action is allowed -----
function isActionEnabled(order: Order, action: string, role: string | undefined) {
    switch (action) {
        case 'approve_payment':
        case 'reject_payment':
            return (
                (role === 'cashier' || role === 'admin' || role === 'super-admin') &&
                !order.is_payment_approved &&
                order.status === 'pending'
            )
        case 'approve_delivery':
            return (
                (role === 'hauling' || role === 'admin' || role === 'super-admin') &&
                !order.is_delivery_approved &&
                order.status === 'paid' &&
                order.delivery_status === 'undelivered'
            )
        case 'mark_delivered':
            return (
                (role === 'hauling' || role === 'admin' || role === 'super-admin') &&
                order.is_delivery_approved &&
                order.delivery_status === 'undelivered'
            )
        default:
            return false
    }
}

// ----- Dashboard Component -----
export default function Dashboard() {
    const { user } = useAuth()
    const role: 'cashier' | 'admin' | 'super-admin' | 'hauling' | 'driver' | 'customer' | undefined = user?.role as any

    const [orders, setOrders] = useState<Order[] | null>(null)
    const [tankers, setTankers] = useState<Tanker[] | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [loadingAction, setLoadingAction] = useState<number | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)

    // Pagination & filters
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 8
    const [searchCustomer, setSearchCustomer] = useState('')
    const [filterStatus, setFilterStatus] = useState<'all' | 'awaiting_verification' | 'paid' | 'rejected'>('all')
    const [filterDelivery, setFilterDelivery] = useState<'all' | 'delivered' | 'undelivered'>('all')
    const [filterPayment, setFilterPayment] = useState<'all' | 'approved' | 'not_approved'>('all')

    // Fetch orders & tankers
    const fetchData = () => {
        Promise.all([getJSON<Order[]>('/api/orders/orders/'), getJSON<Tanker[]>('/api/tankers/tankers/')])
            .then(([o, t]) => { setOrders(o); setTankers(t) })
            .catch((e) => setError(String(e)))
    }

    useEffect(() => { fetchData() }, [])

    if (!orders || !tankers) return <Loading />
    if (error) return <div className="text-red-600">{error}</div>

    // Derived KPIs
    const total = orders.length
    const awaiting = orders.filter(o => o.status === 'awaiting_verification').length
    const delivered = orders.filter(o => o.delivery_status === 'delivered').length
    const undelivered = orders.filter(o => o.delivery_status === 'undelivered').length

    // ----- Handle Action -----
    const handleAction = async (orderId: number, action: string, order: Order) => {
        if (!isActionEnabled(order, action, role)) return

        try {
            setLoadingAction(orderId)
            await postJSON(`/api/orders/orders/${orderId}/${action}/`, {})
            fetchData()
        } catch (e) {
            console.error(e)
        } finally {
            setLoadingAction(null)
        }
    }

    // ----- Filters -----
    const handleSearchChange = (value: string) => { setSearchCustomer(value); setCurrentPage(1) }
    const handleFilterStatusChange = (value: typeof filterStatus) => { setFilterStatus(value); setCurrentPage(1) }
    const handleFilterDeliveryChange = (value: typeof filterDelivery) => { setFilterDelivery(value); setCurrentPage(1) }
    const handleFilterPaymentChange = (value: typeof filterPayment) => { setFilterPayment(value); setCurrentPage(1) }
    const resetFilters = () => {
        setSearchCustomer(''); setFilterStatus('all'); setFilterDelivery('all'); setFilterPayment('all'); setCurrentPage(1)
    }

    // Apply filters
    const filteredOrders = orders
        .filter(o => !searchCustomer || (o.customer?.full_name?.toLowerCase().includes(searchCustomer.toLowerCase()) || o.customer?.username?.toLowerCase().includes(searchCustomer.toLowerCase())))
        .filter(o => filterStatus === 'all' || o.status === filterStatus || (filterStatus === 'paid' && o.is_payment_approved) || (filterStatus === 'rejected' && !o.is_payment_approved))
        .filter(o => filterDelivery === 'all' || o.delivery_status === filterDelivery)
        .filter(o => filterPayment === 'all' || (filterPayment === 'approved' && o.is_payment_approved) || (filterPayment === 'not_approved' && !o.is_payment_approved))

    // Pagination
    const totalPages = Math.ceil(filteredOrders.length / itemsPerPage)
    const paginatedOrders = filteredOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

    return (
        <div className="space-y-6">
            {/* KPI cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KPI title="Total Orders" value={total} />
                <KPI title="Awaiting Verification" value={awaiting} />
                <KPI title="Delivered" value={delivered} />
                <KPI title="Undelivered" value={undelivered} />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2 items-center">
                <input type="text" placeholder="Search Customer" value={searchCustomer} onChange={e => handleSearchChange(e.target.value)} className="border p-1 rounded" />
                <select value={filterStatus} onChange={e => handleFilterStatusChange(e.target.value as any)} className="border p-1 rounded">
                    <option value="all">All Status</option>
                    <option value="awaiting_verification">Awaiting Verification</option>
                    <option value="paid">Paid</option>
                    <option value="rejected">Rejected</option>
                </select>
                <select value={filterDelivery} onChange={e => handleFilterDeliveryChange(e.target.value as any)} className="border p-1 rounded">
                    <option value="all">All Delivery</option>
                    <option value="delivered">Delivered</option>
                    <option value="undelivered">Undelivered</option>
                </select>
                <select value={filterPayment} onChange={e => handleFilterPaymentChange(e.target.value as any)} className="border p-1 rounded">
                    <option value="all">All Payment</option>
                    <option value="approved">Approved</option>
                    <option value="not_approved">Not Approved</option>
                </select>
                <button className="bg-gray-500 text-white px-3 py-1 rounded" onClick={resetFilters}>Reset Filters</button>
            </div>

            {/* Orders & Tankers */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card title="Orders">
                    <ul className="divide-y">
                        {paginatedOrders.map(o => (
                            <li key={o.id} className="py-3 text-sm">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex flex-col">
                                        <div className="font-medium text-gray-900">
                                            Order #{o.id} • {o.customer?.full_name || o.customer?.username || '—'}
                                        </div>
                                        <div className="text-gray-600">
                                            {o.fuel_type} • {o.quantity} L • {o.tanker?.name || '—'} / Comp {o.compartment?.compartment_number ?? '—'}
                                        </div>
                                        <div className="text-xs mt-1">
                                            Payment Approved: {o.is_payment_approved ? '✅' : '❌'} | Delivery Approved: {o.is_delivery_approved ? '✅' : '❌'}
                                        </div>

                                        {o.payment_proof && (role === 'cashier' || role === 'admin' || role === 'super-admin') && (
                                            <img
                                                src={o.payment_proof}
                                                alt="Payment Proof"
                                                className="mt-1 h-10 w-10 object-cover rounded cursor-pointer border"
                                                onClick={() => setPreviewUrl(o.payment_proof)}
                                            />
                                        )}
                                    </div>

                                    <div className="text-right text-xs text-gray-500 flex flex-col gap-1">
                                        <div>Status: {o.status}</div>
                                        <div>Delivery: {o.delivery_status}</div>

                                        {/* CASHIER buttons */}
                                        <div className="flex gap-1 mt-1">
                                            <button
                                                className="bg-green-500 text-white px-2 py-1 rounded disabled:opacity-50"
                                                disabled={!isActionEnabled(o, 'approve_payment', role) || loadingAction === o.id}
                                                onClick={() => handleAction(o.id, 'approve_payment', o)}
                                            >Approve</button>
                                            <button
                                                className="bg-red-500 text-white px-2 py-1 rounded disabled:opacity-50"
                                                disabled={!isActionEnabled(o, 'reject_payment', role) || loadingAction === o.id}
                                                onClick={() => handleAction(o.id, 'reject_payment', o)}
                                            >Reject</button>
                                        </div>

                                        {/* HAULING / ADMIN buttons */}
                                        <button
                                            className="bg-blue-500 text-white px-2 py-1 rounded disabled:opacity-50 mt-1"
                                            disabled={!isActionEnabled(o, 'approve_delivery', role) || loadingAction === o.id}
                                            onClick={() => handleAction(o.id, 'approve_delivery', o)}
                                        >Approve Delivery</button>

                                        <button
                                            className="bg-green-700 text-white px-2 py-1 rounded disabled:opacity-50 mt-1"
                                            disabled={!isActionEnabled(o, 'mark_delivered', role) || loadingAction === o.id}
                                            onClick={() => handleAction(o.id, 'mark_delivered', o)}
                                        >Mark Delivered</button>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>

                    {/* Pagination */}
                    <div className="mt-2 flex justify-center gap-1">
                        <button className="px-2 py-1 border rounded disabled:opacity-50" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Prev</button>
                        <span className="px-2 py-1">{currentPage} / {totalPages || 1}</span>
                        <button className="px-2 py-1 border rounded disabled:opacity-50" disabled={currentPage === totalPages || totalPages === 0} onClick={() => setCurrentPage(p => p + 1)}>Next</button>
                    </div>
                </Card>

                <Card title="Active Tankers">
                    <ul className="divide-y">
                        {tankers.map(t => (
                            <li key={t.id} className="py-3 text-sm">
                                <div className="flex items-center justify-between">
                                    <div className="font-medium text-gray-900">{t.name}</div>
                                    <div className="text-gray-600">Compartments: {t.compartment_count}</div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>

            {/* Payment Proof Modal */}
            {previewUrl && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={() => setPreviewUrl(null)}>
                    <div className="bg-white p-4 rounded shadow-lg max-w-lg max-h-[80vh] overflow-auto">
                        <img src={previewUrl} alt="Payment Proof" className="max-w-full max-h-[70vh]" />
                        <button className="mt-2 bg-red-500 text-white px-3 py-1 rounded" onClick={() => setPreviewUrl(null)}>Close</button>
                    </div>
                </div>
            )}
        </div>
    )
}

// ----- KPI & Card Components -----
function KPI({ title, value }: { title: string; value: number | string }) {
    return (
        <div className="rounded-lg border bg-white p-4 shadow">
            <div className="text-sm text-gray-500">{title}</div>
            <div className="mt-1 text-3xl font-bold">{value}</div>
        </div>
    )
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="rounded-lg border bg-white p-4 shadow">
            <div className="mb-3 text-lg font-semibold">{title}</div>
            {children}
        </div>
    )
}
