export function orderTotal(order) {
    return order.orderItems.reduce(
        (sum, item) => sum + Number(item.purchasedPrice) * item.quantity,
        0
    )
}

const STATUS_LABELS = {
    PENDING: 'Pending',
    SHIPPED: 'Shipped',
    OUT_FOR_DELIVERY: 'Out for delivery',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
    RETURN_REQUESTED: 'Return requested',
}

export function statusLabel(status) {
    return STATUS_LABELS[status] ?? status
}

export function formatDate(iso) {
    return new Date(iso).toLocaleDateString('en-IN', {day: 'numeric', month: 'short', year: 'numeric'})
}