import { Outlet } from "react-router";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout() {
    return (
        <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="mx-auto max-w-6xl p-4">
                <Outlet />
            </main>
            <Footer />
        </div>
    )
} 