export interface ProductRating {
  rate: number
  count: number
}

export interface Product {
  id: number
  title: string
  price: number
  description: string
  category: string
  image: string
  rating: ProductRating
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface Customer {
  name: string
  email: string
}

export type OrderStatus = 'Processing' | 'Shipped' | 'Delivered'

export interface Order {
  id: string
  createdAt: string
  status: OrderStatus
  items: CartItem[]
  total: number
  customer: Customer
  address: {
    street: string
    city: string
    region: string
    postalCode: string
    country: string
  }
}

export type NewOrder = Omit<Order, 'id' | 'createdAt' | 'status'>
export type SortOption = 'featured' | 'price-low' | 'price-high' | 'rating'
export type AuthMode = 'login' | 'signup'

export interface PersistedAppData {
  cart: CartItem[]
  customer: Customer | null
  orders: Order[]
}
