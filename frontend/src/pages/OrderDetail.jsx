import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { apiFetch } from "../api/client";
import { formatDate, orderTotal } from "../utils/order";
import StatusBadge from "../components/StatusBadge";
import { formatPrice, thumbnailOf } from "../utils/sneaker";

export default function OrderDetail() {
    const { id } = useParams()
    const [order, setOrder] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [actionError, setActionError] = useState('')
    const [working, setWorking] = useState(false)

    useEffect(() => {
        let ignore = false
        setLoading(true)
        setError('')
        apiFetch(`/orders/${id}`)
            .then((data) => {if (!ignore) setOrder(data)})
            .catch((err) => {if (!ignore) setError(err.message)})
            .finally(() => {if (!ignore) setLoading(false)})
        return () => {ignore = true}
    }, [id])

    if (loading) return <p>Loading...</p>
    if (error) {
        return (
            <div>
                <p className="mb-2 text-red-600">{error}</p>
                <Link to="/orders" className="underline">Back to your orders</Link>
            </div>
        )
    }

    async function changeStatus(newStatus, confirmText) {
        if (!window.confirm(confirmText)) return
        setActionError('')
        setWorking(true)
        try {
            await apiFetch(`/orders/${id}`, {method: 'PATCH', body: {newStatus}})
            setOrder(await apiFetch(`/orders/${id}`))
        } catch (err) {
            setActionError(err.message)
        } finally {
            setWorking(false)
        }
    }

    return (
        <section className="mx-auto max-w-3xl">
            <Link to='/orders' className="underline">← All orders</Link>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h1 className="font-heading text-3xl font-semibold">Order #{order.id}</h1>
                    <p className="opacity-70">Placed on {formatDate(order.purchasedDate)}</p>
                </div>
                <StatusBadge status={order.status} />
            </div>

            <ul className="mt-6 flex flex-col gap-3">
                {order.orderItems.map((item) => {
                    const {variant} = item
                    const colorway = variant.colorway
                    const thumb = thumbnailOf(colorway)
                    return (
                        <li key={item.id} className="flex gap-4 rounded-2xl bg-card p-4">
                            {thumb && <img src={thumb.url} alt={colorway.sneaker.name} className="h-24 w-24 rounded-xl object-contain" />}
                            <div className="flex-1">
                                <p className="font-heading font-semibold uppercase">{colorway.sneaker.name}</p>
                                <p className="text-sm opacity-70">{colorway.color} · Size {variant.size} · Qty {item.quantity}</p>
                            </div>
                            <p className="font-heading font-semibold">
                                {formatPrice(Number(item.purchasedPrice) * item.quantity)}
                            </p>
                        </li>
                    )
                })}
            </ul>

            <div className="mt-4 flex justify-between rounded-2xl bg-card p-4 font-heading text-xl font-semibold">
                <span>Total</span>
                <span>{formatPrice(orderTotal(order))}</span>
            </div>

            <div className="mt-4 rounded-2xl bg-card p-4">
                <h2 className="mb-2 font-heading text-xl font-semibold">Shipping to</h2>
                {order.shippingAddress ? (
                    <>
                        <p>{order.shippingName}</p>
                        <p className="whitespace-pre-line">{order.shippingAddress}</p>
                        <p>{order.shippingPhone}</p>
                    </>
                ) : (
                    <p className="opacity-70">No address recorded for this order.</p>
                )}
            </div>

            {actionError && <p className="mt-4 text-red-600">{actionError}</p>}
            <div className="mt-4 flex gap-3">
                {order.status === 'PENDING' && (
                    <button disabled={working} onClick={() => changeStatus('CANCELLED', 'Cancel this order?')}
                        className="h-12 rounded-lg bg-ink px-6 font-heading text-sm font-medium uppercase text-white disabled:opacity-50">
                        {working ? 'Cancelling...' : 'Cancel order'}
                    </button>
                )}
                {order.status === 'DELIVERED' && (
                    <button disabled={working} onClick={() => changeStatus('RETURN_REQUESTED', 'Request a return for this order?')}
                        className="h-12 rounded-lg bg-ink px-6 font-heading text-sm font-medium uppercase text-white disabled:opacity-50">
                        Request return
                    </button>
                )}
            </div>
        </section>
    )
}