import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from 'react'

import type {
  CartItem,
  Customer,
  Order,
  PersistedAppData,
  Product,
} from '../types'
import { refreshAccessToken } from '../services/auth'

const STORAGE_KEY = 'forma-store-data'

interface AppState {
  cart: CartItem[]
  customer: Customer | null
  orders: Order[]
  accessToken: string | null
  isSessionLoading: boolean
}

type AppAction =
  | { type: 'cart/add'; product: Product; quantity: number }
  | { type: 'cart/set-quantity'; productId: number; quantity: number }
  | { type: 'cart/remove'; productId: number }
  | { type: 'cart/clear' }

  // Authentication
  | {
      type: 'auth/login'
      customer: Customer
      accessToken: string
    }
  | {
      type: 'auth/refresh'
      accessToken: string
    }
  | {
      type: 'auth/logout'
    }

  | { type: 'orders/add'; order: Order }

interface AppContextValue extends AppState {
  cartCount: number
  subtotal: number
  isSessionLoading: boolean

  addToCart: (product: Product, quantity?: number) => void
  setQuantity: (productId: number, quantity: number) => void
  removeFromCart: (productId: number) => void
  clearCart: () => void

  // Authentication
  login: (customer: Customer, accessToken: string) => void
  setAccessToken: (accessToken: string) => void
  logout: () => void

  placeOrder: (order: Order) => void
}

const AppContext = createContext<AppContextValue | null>(null)

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isProduct(value: unknown): value is Product {
  if (!isObject(value) || !isObject(value.rating)) return false

  return (
    typeof value.id === 'number' &&
    typeof value.title === 'string' &&
    typeof value.price === 'number' &&
    typeof value.description === 'string' &&
    typeof value.category === 'string' &&
    typeof value.image === 'string' &&
    typeof value.rating.rate === 'number' &&
    typeof value.rating.count === 'number'
  )
}

function isCartItem(value: unknown): value is CartItem {
  return (
    isObject(value) &&
    typeof value.quantity === 'number' &&
    value.quantity > 0 &&
    isProduct(value.product)
  )
}

function isCustomer(value: unknown): value is Customer {
  return (
    isObject(value) &&
    typeof value.name === 'string' &&
    typeof value.email === 'string'
  )
}

function isOrder(value: unknown): value is Order {
  if (
    !isObject(value) ||
    !isObject(value.address) ||
    !isCustomer(value.customer)
  ) {
    return false
  }

  const status = value.status

  return (
    typeof value.id === 'string' &&
    typeof value.createdAt === 'string' &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    (status === 'Processing' ||
      status === 'Shipped' ||
      status === 'Delivered') &&
    Array.isArray(value.items) &&
    value.items.every(isCartItem) &&
    typeof value.total === 'number' &&
    typeof value.address.street === 'string' &&
    typeof value.address.city === 'string' &&
    typeof value.address.region === 'string' &&
    typeof value.address.postalCode === 'string' &&
    typeof value.address.country === 'string'
  )
}

function readStoredData(): AppState {
  try {
    const rawData = localStorage.getItem(STORAGE_KEY)

    if (!rawData) {
      return {
        cart: [],
        customer: null,
        orders: [],
        accessToken: null,
        isSessionLoading: false,
      }
    }

    const data: unknown = JSON.parse(rawData)

    if (!isObject(data)) {  
      return {
        cart: [],
        customer: null,
        orders: [],
        accessToken: null,
        isSessionLoading: false,
      }
    }

    return {
      cart: Array.isArray(data.cart)
        ? data.cart.filter(isCartItem)
        : [],

      customer: isCustomer(data.customer)
        ? data.customer
        : null,

      orders: Array.isArray(data.orders)
        ? data.orders.filter(isOrder)
        : [],

      isSessionLoading: false,

      // Access token is NOT restored from localStorage
      accessToken: null,
    }
  } catch (error) {
    console.error('Could not restore saved store data.', error)

    return {
      cart: [],
      customer: null,
      orders: [],
      accessToken: null,
      isSessionLoading: true,
    }
  }
}

function reducer(
  state: AppState,
  action: AppAction,
): AppState {
  switch (action.type) {
    case 'cart/add': {
      const existing = state.cart.find(
        (item) => item.product.id === action.product.id,
      )

      return {
        ...state,

        cart: existing
          ? state.cart.map((item) =>
              item.product.id === action.product.id
                ? {
                    ...item,
                    quantity:
                      item.quantity + action.quantity,
                  }
                : item,
            )
          : [
              ...state.cart,
              {
                product: action.product,
                quantity: action.quantity,
              },
            ],
      }
    }

    case 'cart/set-quantity':
      return {
        ...state,

        cart: state.cart
          .map((item) =>
            item.product.id === action.productId
              ? {
                  ...item,
                  quantity: action.quantity,
                }
              : item,
          )
          .filter((item) => item.quantity > 0),
      }

    case 'cart/remove':
      return {
        ...state,
        cart: state.cart.filter(
          (item) =>
            item.product.id !== action.productId,
        ),
      }

    case 'cart/clear':
      return {
        ...state,
        cart: [],
      }

    // -------------------------
    // AUTHENTICATION
    // -------------------------

    case 'auth/login':
      return {
        ...state,
        customer: action.customer,
        accessToken: action.accessToken,
      }

    case 'auth/refresh':
      return {
        ...state,
        accessToken: action.accessToken,
      }

    case 'auth/logout':
      return {
        ...state,
        customer: null,
        accessToken: null,
      }

    // -------------------------
    // ORDERS
    // -------------------------

    case 'orders/add':
      return {
        ...state,
        orders: [
          action.order,
          ...state.orders,
        ],
        cart: [],
      }
  }
}

export function AppProvider({
  children,
}: {
  children: ReactNode
}) {
  const [state, dispatch] = useReducer(
    reducer,
    undefined,
    readStoredData,
  )
  const [isSessionLoading, setIsSessionLoading] =  useState(true)
 useEffect(() => {
  async function restoreSession() {
    if (!state.customer) {
      setIsSessionLoading(false)
      return
    }

    try {
      const newAccessToken =
        await refreshAccessToken()

      dispatch({
        type: 'auth/refresh',
        accessToken: newAccessToken,
      })
    } catch (error) {
      console.log('No active session to restore.')

      dispatch({
        type: 'auth/logout',
      })
    } finally {
      setIsSessionLoading(false)
    }
  }

  restoreSession()
}, [])
  // Save cart, customer and orders.
  // We intentionally DO NOT save accessToken.
  useEffect(() => {
    try {
      const persistedData: PersistedAppData = {
        cart: state.cart,
        customer: state.customer,
        orders: state.orders,
      }

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(persistedData),
      )
    } catch (error) {
      console.error(
        'Could not save store data in this browser.',
        error,
      )
    }
  }, [state])

  // -------------------------
  // CART FUNCTIONS
  // -------------------------

  const addToCart = useCallback(
    (product: Product, quantity = 1) => {
      dispatch({
        type: 'cart/add',
        product,
        quantity,
      })
    },
    [],
  )

  const setQuantity = useCallback(
    (productId: number, quantity: number) => {
      dispatch({
        type: 'cart/set-quantity',
        productId,
        quantity,
      })
    },
    [],
  )

  const removeFromCart = useCallback(
    (productId: number) => {
      dispatch({
        type: 'cart/remove',
        productId,
      })
    },
    [],
  )

  const clearCart = useCallback(() => {
    dispatch({
      type: 'cart/clear',
    })
  }, [])

  // -------------------------
  // AUTH FUNCTIONS
  // -------------------------

  const login = useCallback(
    (
      customer: Customer,
      accessToken: string,
    ) => {
      dispatch({
        type: 'auth/login',
        customer,
        accessToken,
      })
    },
    [],
  )

  const setAccessToken = useCallback(
    (accessToken: string) => {
      dispatch({
        type: 'auth/refresh',
        accessToken,
      })
    },
    [],
  )

  const logout = useCallback(() => {
    dispatch({
      type: 'auth/logout',
    })
  }, [])

  // -------------------------
  // ORDER FUNCTION
  // -------------------------

  const placeOrder = useCallback(
    (order: Order) => {
      dispatch({
        type: 'orders/add',
        order,
      })
    },
    [],
  )

  // -------------------------
  // CONTEXT VALUE
  // -------------------------

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      isSessionLoading,

      cartCount: state.cart.reduce(
        (count, item) =>
          count + item.quantity,
        0,
      ),

      subtotal: state.cart.reduce(
        (total, item) =>
          total +
          item.product.price *
            item.quantity,
        0,
      ),

      addToCart,
      setQuantity,
      removeFromCart,
      clearCart,

      login,
      setAccessToken,
      logout,

      placeOrder,
    }),
    [
      state,
      isSessionLoading,
      addToCart,
      setQuantity,
      removeFromCart,
      clearCart,
      login,
      setAccessToken,
      logout,
      placeOrder,
    ],
  )

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext)

  if (!context) {
    throw new Error(
      'useApp must be used inside AppProvider.',
    )
  }

  return context
}