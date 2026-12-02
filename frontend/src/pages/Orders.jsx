import { useEffect, useState } from "react";
import { Link } from "react-router";
import { formatDate, orderTotal } from "../utils/order";
import StatusBadge from "../components/StatusBadge";
import { formatPrice, thumbnailOf } from "../utils/sneaker";
import { apiFetch } from "../api/client";

export default function Orders() {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let ignore = false
        apiFetch('/orders')
            .then((data) => {if (!ignore) setOrders(data)})
            .catch((err) => {if (!ignore) setError(err.message)})
            .finally(() => {if (!ignore) setLoading(false)})
        return () => {ignore = true}
    }, [])

    if (loading) return <p>Loading...</p>
    if (error) return <p className="text-red-600">{error}</p>
    if (orders.length === 0) {
        return (
            <div>
                <p className="mb-2">You have not placed any orders yet.</p>
                <Link to='/store' className="underline">Browse the store</Link>
            </div>
        )
    }

    return (
        <section>
            <h1 className="mb-6 font-heading text-4xl font-semibold">Your orders</h1>
            <ul className="flex flex-col gap-4">
                {orders.map((order) => (
                    <li key={order.id}>
                        <Link to={`/orders/${order.id}`} className="block rounded-2xl bg-card p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="font-heading font-semibold">Order #{order.id}</p>
                                    <p className="text-sm opacity-70">{formatDate(order.purchasedDate)}</p>
                                </div>
                                <StatusBadge status={order.status} />
                            </div>
                            <div className="mt-3 flex gap-2">
                                {order.orderItems.slice(0, 4).map((item) => {
                                    const thumb = thumbnailOf(item.variant.colorway)
                                    return thumb ? (
                                        <img key={item.id} src={thumb.url} alt="" className="h-16 w-16 rounded-lg bg-white object-contain" />
                                    ) : null
                                })}
                            </div>
                            <p className="mt-3 font-heading font-semibold">{formatPrice(orderTotal(order))}</p>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}