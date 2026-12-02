import { useEffect, useState } from "react"
import { apiFetch } from "../api/client"

export function useSneakers() {
    const [sneakers, setSneakers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let ignore = false
        apiFetch('/sneakers')
            .then((list) => setSneakers(list))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
        return () => {ignore = true}
    }, [])

    return { sneakers, loading, error }
}