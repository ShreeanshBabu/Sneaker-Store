import { Link } from "react-router";

export default function Footer() {
    return (
        <footer className="mt-16 bg-ink px-6 py-12 text-canvas">
            <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
                <div>
                    <p className="mb-2 font-heading text-3xl font-semibold text-accent">About us</p>
                    <p className="max-w-sm">Everyday sneakers and fresh drops.</p>
                </div>
                <div>
                    <p className="mb-3 font-heading text-2xl font-semibold text-accent">Shop</p>
                    <ul className="flex flex-col gap-2">
                        <li><Link to='/store'>All sneakers</Link></li>
                        <li><Link to='/cart'>Cart</Link></li>
                        <li><Link to='/orders'>Orders</Link></li>
                    </ul>
                </div>
            </div>
            <p className="mx-auto mt-10 max-w-6xl text-sm opacity-70">© {new Date().getFullYear()} NIJ</p>
        </footer>
    )
}