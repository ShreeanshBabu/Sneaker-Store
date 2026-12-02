import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
    const {user, loading, logout} = useAuth()
    const {itemCount} = useCart()
    
    return (
        <nav className="flex items-center justify-between border-b p-4">
            <Link to="/" className="font-heading text-xl font-semibold text-brand">NIJ</Link>
            <div className="flex items-center gap-4">
                <Link to="/store">Store</Link>
                <Link to="/cart" className="flex items-center gap-1">
                    Cart
                    {itemCount > 0 && (
                        <span className="rounded-full bg-accent px-2 text-sm font-semibold">{itemCount}</span>
                    )}
                </Link>
                {!loading && (
                    user ? (
                        <>
                            <Link to='/orders'>Orders</Link>
                            <span>{user.name}</span>
                            <button onClick={logout} className="rounded bg-black px-3 py-1 text-white">
                                Logout
                            </button>
                            {user.role === 'ADMIN' && <Link to="/admin">Admin</Link>}
                        </>
                    ) : (
                        <Link to='/login'>Login</Link>
                    )
                )}
            </div>
        </nav>
    )
}