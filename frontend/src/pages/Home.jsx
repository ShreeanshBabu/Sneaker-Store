import { Link } from "react-router";
import { useSneakers } from "../hooks/useSneakers";
import { getCardData } from "../utils/sneaker";
import ProductCard from "../components/ProductCard";

export default function Home() {
    const { sneakers, loading, error } = useSneakers()

    if (loading) return <p>Loading...</p>
    if (error) return <p className="text-red-600">{error}</p>

    const newest = [...sneakers].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt) 
    )
    const featured = newest[0]
    const drops = newest.slice(0, 4)

    const featuredImage = featured ? getCardData(featured).image : null

    return (
        <div className="flex flex-col gap-16">
            <h1 className="font-heading text-6xl font-bold uppercase leading-none sm:text-8xl lg:text-9xl">
                Do it <span className="text-brand">right</span>
            </h1>

            {featured && (
                <section className="grid overflow-hidden rounded-[48px] bg-ink md:grid-cols-2">
                    <div className="flex flex-col justify-end gap-4 p-8 sm:p-12">
                        <p className="font-heading text-4xl font-semibold uppercase text-white sm:text-6xl">
                            {featured.name}
                        </p>
                        <p className="line-clamp-2 text-lg text-canvas">{featured.description}</p>
                        <Link
                            to={`/sneakers/${featured.id}`}
                            className="w-fit rounded-lg bg-brand px-8 py-3 font-heading text-sm font-medium uppercase tracking-wide text-white"
                        >
                            Shop now
                        </Link>
                    </div>
                    <div className="m-4 flex items-center justify-center rounded-[36px] bg-card p-6">
                        {featuredImage && (
                            <img src={featuredImage} alt={featured.name} className="max-h-80 object-contain" />
                        )}
                    </div>
                </section>
            )}

            <section>
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <h2 className="max-w-xl font-heading text-4xl font-semibold uppercase leading-none sm:text-6xl">
                        Don't miss out new drops
                    </h2>
                    <Link
                        to="/store"
                        className="rounded-lg bg-brand px-8 py-3 font-heading text-sm font-medium uppercase tracking-wide text-white"
                    >
                        Shop new drops
                    </Link>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {drops.map((s) => (
                        <ProductCard key={s.id} sneaker={s} />
                    ))}
                </div>
            </section>
        </div>
    )
}