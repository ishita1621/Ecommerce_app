import { useCallback, useEffect, useState } from 'react'
import { getProducts } from '../services/products'
import type { Product } from '../types'

interface UseProductsResult {
  products: Product[]
  loading: boolean
  error: string | null
  retry: () => void
}

export function useProducts(): UseProductsResult {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [requestKey, setRequestKey] = useState(0)
  const retry = useCallback(() => {
    setLoading(true)
    setError(null)
    setRequestKey((current) => current + 1)
  }, [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    getProducts()
      .then((data) => {
        if (active) setProducts(data)
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Products could not be loaded.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [requestKey])
  

  return { products, loading, error, retry }
}
