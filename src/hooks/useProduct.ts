import { useCallback, useEffect, useState } from 'react'
import { getProduct } from '../services/products'
import type { Product } from '../types'

interface UseProductResult {
  product: Product | null
  loading: boolean
  error: string | null
  retry: () => void
}

export function useProduct(productId: number): UseProductResult {
  const [product, setProduct] = useState<Product | null>(null)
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
    if (!Number.isInteger(productId) || productId < 1) {
      setError('This product address is not valid.')
      setLoading(false)
      return () => {
        active = false
      }
    }
    getProduct(productId)
      .then((data) => {
        if (active) setProduct(data)
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'This product could not be loaded.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [productId, requestKey])

  return { product, loading, error, retry }
}
