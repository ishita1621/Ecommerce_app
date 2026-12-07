import axios from 'axios'
import type { Product } from '../types'

const api = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 12000,
})

interface DummyJsonProduct {
  id: number
  title: string
  price: number
  description: string
  category: string
  rating: number
  thumbnail: string
  images?: string[]
  reviews?: Array<{ rating: number }>
}

interface DummyJsonProductList {
  products: DummyJsonProduct[]
}

function toProduct(data: DummyJsonProduct): Product {
  return {
    id: data.id,
    title: data.title,
    price: data.price,
    description: data.description,
    category: data.category,
    image: data.images?.[0] ?? data.thumbnail,
    rating: {
      rate: data.rating,
      count: data.reviews?.length ?? 0,
    },
  }
}

export async function getProducts(): Promise<Product[]> {
  const response = await api.get<DummyJsonProductList>('/products?limit=0')
  return response.data.products.map(toProduct)
}

export async function getProduct(productId: number): Promise<Product> {
  const response = await api.get<DummyJsonProduct>(`/products/${productId}`)
  return toProduct(response.data)
}
