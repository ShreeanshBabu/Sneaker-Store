import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { apiFetch } from "../api/client";

const CartContext = createContext(null)

export function CartProvider({children}) {
    const { user } = useAuth()
    const [cart, setCart] = useState(null)
    const [cartLoading, setCartLoading] = useState(true)

    useEffect(() => {
        setCart(null)
        setCartLoading(true)
        if (!user) return
        let ignore = false
        apiFetch('/cart')
            .then((data) => {if (!ignore) setCart(data)})
            .catch(() => {if (!ignore) setCart(null)})
            .finally(() => { if (!ignore) setCartLoading(false) })
        return () => { ignore = true }
    }, [user])

    async function refreshCart() {
        setCart(await apiFetch('/cart'))
    }

    async function addItem(variantId, quantity = 1) {
        await apiFetch('/cart/items', {method: 'POST', body: {variantId, quantity}})
        await refreshCart()
    }

    async function updateQuantity(itemId, delta) {
        await apiFetch(`/cart/items/${itemId}`, {method: 'PATCH', body: {delta}})
        await refreshCart()
    }

    async function removeItem(itemId) {
        await apiFetch(`/cart/items/${itemId}`, {method: 'DELETE'})
        await refreshCart()
    }

    const itemCount = (cart?.cartItems ?? []).reduce((sum, item) => sum + item.quantity, 0)

    return (
        <CartContext.Provider value={{ cart, itemCount, cartLoading, addItem, refreshCart, updateQuantity, removeItem }}>
            {children}
        </CartContext.Provider>
    )
}

export function useCart() {
    return useContext(CartContext)
}