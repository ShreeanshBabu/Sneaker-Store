import { statusLabel } from "../utils/order"

const styles = {
    CANCELLED: 'bg-ink/10 text-ink/60',
    DELIVERED: 'bg-green-100 text-green-800',
    RETURN_REQUESTED: 'bg-accent/30 text-ink',
}

export default function StatusBadge({status}) {
    return (
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${styles[status] ?? 'bg-brand/15 text-brand'}`}>
            {statusLabel(status)}
        </span>
    )
}