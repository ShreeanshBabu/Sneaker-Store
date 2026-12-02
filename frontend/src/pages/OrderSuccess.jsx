import { Link, useLocation } from "react-router";

export default function OrderSuccess() {
    const {state} = useLocation()
    return (
        <div className="mx-auto mt-10 max-w-md text-center">
            <h1 className="mb-2 font-heading text-4xl font-semibold">Order Placed</h1>
            {state?.orderId && (
                <>
                    <p className="mb-4">Your order number is #{state.orderId}.</p>
                    <Link to={`/orders/${state.orderId}`} className="mb-4 block underline">View order</Link>
                </>
            )}
            <Link to='/store' className="underline">Continue shopping</Link>
        </div>
    )
}