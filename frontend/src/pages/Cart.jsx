import { useState } from "react"
import { useCart } from "../context/CartContext"
import { Link } from "react-router"
import { cartSubtotal, formatPrice } from "../utils/sneaker"

export default function Cart() {
    const { cart, cartLoading, updateQuantity, removeItem } = useCart()
    const [error, setError] = useState('')

    if (cartLoading) return <p>Loading...</p>
    if (!cart) return <p className="text-red-600">Could not load your cart.</p>

    const items = cart.cartItems
    if (items.length === 0) {
        return (
            <div>
                <p className="mb-2">Your cart is empty.</p>
                <Link to='/store' className="underline">Browse the store</Link>
            </div>
        )
    }

    const subtotal = cartSubtotal(items)

    async function change(action) {
        setError('')
        try {
            await action()
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <section>
            <h1 className="mb-6 font-heading text-4xl font-semibold">Your cart</h1>
            {error && <p className="mb-4 text-red-600">{error}</p>}
            <ul className="flex flex-col gap-4">
                {items.map((item) => {
                    const {variant} = item
                    const colorway = variant.colorway
                    const sneaker = colorway.sneaker
                    const thumb = colorway.images.find((i) => i.isThumbnail) || colorway.images[0]
                    const unit = Number(variant.discountedPrice)
                    return (
                        <li key={item.id} className="flex gap-4 rounded-2xl bg-card p-4">
                            {thumb && <img src={thumb.url} alt={sneaker.name} className="h-28 w-28 rounded-xl object-contain" />}
                            <div className="flex flex-1 flex-col gap-1">
                                <Link to={`/sneakers/${sneaker.id}`} className="font-heading font-semibold uppercase">
                                    {sneaker.name}
                                </Link>
                                <p className="opacity-70">{colorway.color} · Size {variant.size}</p>
                                <p>{formatPrice(unit)}</p>
                                <div>
                                    <button aria-label="Decrease quantity" onClick={() => updateQuantity(item.id, -1)} className="h-8 w-8 rounded bg-white">-</button>
                                    <span>{item.quantity}</span>
                                    <button aria-label="Increase quantity" onClick={() => updateQuantity(item.id, 1)} disabled={item.quantity >= variant.stock} className="h-8 w-8 rounded bg-white disabled:opacity-40">+</button>
                                </div> 
                            </div>
                            <div className="flex flex-col items-end justify-between">
                                <p className="font-heading font-semibold">{formatPrice(unit * item.quantity)}</p>
                                <button onClick={() => change(() => removeItem(item.id))} className="underline">Remove</button>
                            </div>
                        </li>
                    )
                })}
            </ul>
            <div className="mt-6 flex items-center justify-between rounded-2xl bg-card p-4">
                <p className="font-heading text-xl font-semibold">Subtotal: {formatPrice(subtotal)}</p>
                <Link to="/checkout" className="rounded-lg bg-ink px-6 py-3 font-heading text-sm font-medium uppercase text-white">
                    Checkout
                </Link>
            </div>
        </section>
    )
}