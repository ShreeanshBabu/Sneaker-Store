import { Link, useNavigate } from "react-router"
import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import { useState } from "react"
import { apiFetch } from "../api/client"
import { cartSubtotal, formatPrice } from "../utils/sneaker"

const inputClass = 'h-12 w-full rounded-lg border border-ink bg-transparent px-4'

export default function Checkout() {
    const {user} = useAuth()
    const {cart, cartLoading, refreshCart} = useCart()
    const navigate = useNavigate()
    const [name, setName] = useState(user.name)
    const [phone, setPhone] = useState('')
    const [address, setAddress] = useState('')
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)

    if (cartLoading) return <p>Loading...</p>

    const items = cart?.cartItems ?? []
    if (items.length === 0) {
        return (
            <div>
                <p className="mb-2">Your cart is empty.</p>
                <Link to='/store' className="underline">Browse the store</Link>
            </div>
        )
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        setSubmitting(true)
        try {
            const order = await apiFetch('/orders/checkout', {
                method: 'POST',
                body: {shippingName: name, shippingPhone: phone, shippingAddress: address},
            })
            navigate('/order-success', {state: {orderId: order.id}})
            refreshCart().catch(() => {})
        } catch (err) {
            setError(err.message)
        } finally {
            setSubmitting(false)
        }
    }

    return(
        <div className="grid gap-10 lg:grid-cols-[1fr_420px]">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <h2 className="font-heading text-3xl font-semibold">Contact details</h2>
                <p className="opacity-80">Order updates go to {user.email}.</p>

                <h2 className="mt-4 font-heading text-3xl font-semibold">Shipping address</h2>
                {error && <p className="text-red-600">{error}</p>}
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" aria-label="Full name" required className={inputClass} />
                <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Delivery address" aria-label="Delivery address" required rows={3} className="w-full rounded-lg border border-ink bg-transparent p-4" />
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" required minLength={10} className={inputClass} />

                <p className="rounded-lg bg-card p-3 text-sm">
                    Payment is not connected yet. Placing an order does not charge anything.
                </p>
                <button disabled={submitting} className="h-12 rounded-lg bg-ink font-heading text-sm font-medium uppercase text-white disabled:opacity-50">
                    {submitting ? 'Placing order...' : 'Place order'}
                </button>
            </form>

            <aside className="h-fit rounded-3xl bg-card p-6">
                <h2 className="mb-4 font-heading text-3xl font-semibold">Order Summary</h2>
                <ul className="flex flex-col gap-3">
                    {items.map((item) => (
                        <li key={items.id} className="flex justify-between gap-4">
                            <div>
                                <p className="font-heading font-semibold uppercase">{item.variant.colorway.sneaker.name}</p>
                                <p className="text-sm opacity-70">
                                    {item.variant.colorway.color} · Size {item.variant.size} · Qty {item.quantity}
                                </p>
                            </div>
                            <p>{formatPrice(Number(item.variant.discountedPrice) * item.quantity)}</p>
                        </li>
                    ))}
                </ul>
                <div className="mt-4 flex justify-between border-t pt-4 font-heading text-2xl font-semibold">
                    <span>Total</span>
                    <span>{formatPrice(cartSubtotal(items))}</span>
                </div>
            </aside>
        </div>
    )
}