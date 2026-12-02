import { Link, NavLink, Outlet } from "react-router"
import { useAuth } from "../context/AuthContext"

const linkClass = ({isActive}) => `rounded-lg px-4 py-2 font-medium ${isActive ? 'bg-ink text-white' : 'hover:bg-ink/10'}`

export default function AdminLayout() {
    const { user, logout } = useAuth()
    return (
        <div className="flex min-h-screen flex-col md:flex-row">
            <aside className="flex flex-col gap-2 bg-card p-4 md:w-60">
                <p className="mb-4 font-heading text-2xl font-semibold text-brand">NIJ Admin</p>
                <NavLink to="/admin" end className={linkClass}>Dashboard</NavLink>
                <NavLink to="/admin/products" end className={linkClass}>Product</NavLink>
                <NavLink to="/admin/orders" end className={linkClass}>Orders</NavLink>
                <div className="mt-auto flex flex-col gap-2 pt-6">
                    <Link to="/" className="underline">View Store</Link>
                    <p className="text-sm opacity-70">{user.name}</p>
                    <button onClick={logout} className="w-fit underline">Logout</button>
                </div>
            </aside>
            <main className="flex-1 p-6">
                <Outlet />
            </main>
        </div>
    )
}