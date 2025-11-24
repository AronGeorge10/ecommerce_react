import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { apiClient } from '../lib/api'
import { calculateCouponDiscount } from '../utils/coupon'
import type {
  CartTotals,
  CheckoutSummary,
  Coupon,
  DetailedCartItem,
  Product,
  PublicUser,
  RewardOption,
  RewardTransaction,
  StoreActionResult,
} from '../types'

interface StoreContextValue {
  products: Product[]
  cartItems: DetailedCartItem[]
  cartTotals: CartTotals
  cartCount: number
  addToCart: (productId: number, quantity?: number) => Promise<StoreActionResult>
  updateCartQuantity: (productId: number, quantity: number) => Promise<StoreActionResult>
  removeFromCart: (productId: number) => Promise<void>
  clearCart: () => Promise<void>
  availableCoupons: Coupon[]
  activeCoupon: Coupon | null
  applyCoupon: (couponId: number) => StoreActionResult
  removeCoupon: () => void
  redeemReward: (optionId: string) => Promise<StoreActionResult>
  rewardOptions: RewardOption[]
  transactions: RewardTransaction[]
  user: PublicUser | null
  login: (email: string, password: string) => Promise<StoreActionResult>
  register: (payload: { name: string; email: string; password: string; address: string }) => Promise<StoreActionResult>
  logout: () => void
  updateAddress: (address: string) => Promise<StoreActionResult>
  completeCheckout: () => Promise<StoreActionResult & { summary?: CheckoutSummary }>
  searchTerm: string
  setSearchTerm: (value: string) => void
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined)

const SHIPPING_FEE = 100.99

const STORAGE_KEYS = {
  AUTH: 'ec_auth_user',
  ACTIVE_COUPON: 'ec_active_coupon',
} as const

const isBrowser = typeof window !== 'undefined'

const readStorage = <T,>(key: string, fallback: T): T => {
  if (!isBrowser) return fallback
  try {
    const value = window.localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}

const writeStorage = (key: string, value: unknown) => {
  if (!isBrowser) return
  window.localStorage.setItem(key, JSON.stringify(value))
}

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([])
  const [cartItems, setCartItems] = useState<DetailedCartItem[]>([])
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([])
  const [rewardOptions, setRewardOptions] = useState<RewardOption[]>([])
  const [transactions, setTransactions] = useState<RewardTransaction[]>([])
  const [user, setUser] = useState<PublicUser | null>(() => readStorage<PublicUser | null>(STORAGE_KEYS.AUTH, null))
  const [activeCouponId, setActiveCouponId] = useState<number | null>(() =>
    readStorage<number | null>(STORAGE_KEYS.ACTIVE_COUPON, null),
  )
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    apiClient
      .fetchProducts()
      .then(setProducts)
      .catch(() => setProducts([]))
  }, [])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.AUTH, user)
  }, [user])

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ACTIVE_COUPON, activeCouponId)
  }, [activeCouponId])

  const hydrateUserData = useCallback(
    async (userId: number) => {
      try {
        const [cartData, couponData, rewardData] = await Promise.all([
          apiClient.fetchCart(userId),
          apiClient.fetchCoupons(userId),
          apiClient.fetchRewards(userId),
        ])
        setCartItems(cartData)
        setAvailableCoupons(couponData)
        setRewardOptions(rewardData.options)
        setTransactions(rewardData.transactions)
        setUser((prev) => (prev ? { ...prev, rewardPoints: rewardData.rewardPoints } : prev))
      } catch (error) {
        console.error('Failed to load account data', error)
      }
    },
    [],
  )

  useEffect(() => {
    if (user) {
      hydrateUserData(user.id)
    } else {
      setCartItems([])
      setAvailableCoupons([])
      setRewardOptions([])
      setTransactions([])
      setActiveCouponId(null)
    }
  }, [user, hydrateUserData])

  const activeCoupon = useMemo(
    () => (activeCouponId ? availableCoupons.find((coupon) => coupon.id === activeCouponId) ?? null : null),
    [availableCoupons, activeCouponId],
  )

  useEffect(() => {
    if (activeCouponId && !activeCoupon) {
      setActiveCouponId(null)
    }
  }, [activeCoupon, activeCouponId])

  const cartTotals: CartTotals = useMemo(() => {
    const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    const shipping = cartItems.length > 0 ? SHIPPING_FEE : 0
    const discounts = calculateCouponDiscount(activeCoupon, subtotal, shipping)
    const total = Math.max(0, subtotal - discounts.productDiscount + (shipping - discounts.shippingDiscount))
    const rewardsEarned = activeCoupon ? 0 : Math.floor(Math.max(0, subtotal - discounts.productDiscount) / 100)

    return {
      subtotal,
      shipping,
      productDiscount: discounts.productDiscount,
      shippingDiscount: discounts.shippingDiscount,
      total,
      rewardsEarned,
    }
  }, [cartItems, activeCoupon])

  const cartCount = useMemo(() => cartItems.reduce((sum, item) => sum + item.quantity, 0), [cartItems])

  const ensureAuthenticated = (): StoreActionResult => {
    if (!user) {
      return { ok: false, message: 'Please sign in to continue.' }
    }
    return { ok: true }
  }

  const login = useCallback(async (email: string, password: string): Promise<StoreActionResult> => {
    try {
      const authenticated = await apiClient.login(email, password)
      setUser(authenticated)
      return { ok: true }
    } catch (error) {
      return { ok: false, message: error instanceof Error ? error.message : 'Unable to login.' }
    }
  }, [])

  const register = useCallback(
    async (payload: { name: string; email: string; password: string; address: string }): Promise<StoreActionResult> => {
      try {
        const registered = await apiClient.register(payload)
        setUser(registered)
        return { ok: true }
      } catch (error) {
        return { ok: false, message: error instanceof Error ? error.message : 'Unable to create account.' }
      }
    },
    [],
  )

  const addToCart = useCallback(
    async (productId: number, quantity = 1): Promise<StoreActionResult> => {
      const auth = ensureAuthenticated()
      if (!auth.ok || !user) return auth
      try {
        const items = await apiClient.addToCart(user.id, productId, quantity)
        setCartItems(items)
        return { ok: true, message: 'Item added to cart.' }
      } catch (error) {
        return { ok: false, message: error instanceof Error ? error.message : 'Unable to add to cart.' }
      }
    },
    [user],
  )

  const updateCartQuantity = useCallback(
    async (productId: number, quantity: number): Promise<StoreActionResult> => {
      const auth = ensureAuthenticated()
      if (!auth.ok || !user) return auth
      try {
        const items = await apiClient.updateCart(user.id, productId, quantity)
        setCartItems(items)
        return { ok: true }
      } catch (error) {
        return { ok: false, message: error instanceof Error ? error.message : 'Unable to update cart.' }
      }
    },
    [user],
  )

  const removeFromCart = useCallback(
    async (productId: number) => {
      if (!user) return
      try {
        const items = await apiClient.removeFromCart(user.id, productId)
        setCartItems(items)
      } catch (error) {
        console.error(error)
      }
    },
    [user],
  )

  const clearCart = useCallback(async () => {
    if (!user) return
    await apiClient.clearCart(user.id)
    setCartItems([])
  }, [user])

  const applyCoupon = useCallback(
    (couponId: number): StoreActionResult => {
      const auth = ensureAuthenticated()
      if (!auth.ok) return auth
      const coupon = availableCoupons.find((item) => item.id === couponId)
      if (!coupon) {
        return { ok: false, message: 'Coupon is no longer available.' }
      }
      setActiveCouponId(couponId)
      return { ok: true, message: `Coupon ${coupon.code} applied.` }
    },
    [availableCoupons],
  )

  const removeCoupon = useCallback(() => setActiveCouponId(null), [])

  const updateAddress = useCallback(
    async (address: string): Promise<StoreActionResult> => {
      const auth = ensureAuthenticated()
      if (!auth.ok || !user) return auth
      try {
        await apiClient.updateAddress(user.id, address)
        setUser({ ...user, address })
        return { ok: true, message: 'Address updated successfully.' }
      } catch (error) {
        return { ok: false, message: error instanceof Error ? error.message : 'Unable to update address.' }
      }
    },
    [user],
  )

  const redeemReward = useCallback(
    async (optionId: string): Promise<StoreActionResult> => {
      const auth = ensureAuthenticated()
      if (!auth.ok || !user) return auth
      try {
        const data = await apiClient.redeemReward(user.id, optionId)
        setUser({ ...user, rewardPoints: data.rewardPoints })
        setAvailableCoupons((prev) => [data.coupon, ...prev])
        setTransactions(data.transactions)
        return { ok: true, message: `Coupon ${data.coupon.code} unlocked.` }
      } catch (error) {
        return { ok: false, message: error instanceof Error ? error.message : 'Unable to redeem reward.' }
      }
    },
    [user],
  )

  const completeCheckout = useCallback(async (): Promise<StoreActionResult & { summary?: CheckoutSummary }> => {
    const auth = ensureAuthenticated()
    if (!auth.ok || !user) return auth
    if (cartItems.length === 0) {
      return { ok: false, message: 'Your cart is empty.' }
    }
    try {
      const response = await apiClient.checkout(user.id, activeCoupon?.id)
      setCartItems([])
      setUser({ ...user, rewardPoints: response.rewardPoints })
      setActiveCouponId(null)
      await hydrateUserData(user.id)
      return { ok: true, summary: response.summary }
    } catch (error) {
      return { ok: false, message: error instanceof Error ? error.message : 'Unable to complete checkout.' }
    }
  }, [user, cartItems.length, activeCoupon, hydrateUserData])

  const logout = useCallback(() => {
    setUser(null)
    setCartItems([])
    setAvailableCoupons([])
    setTransactions([])
    setRewardOptions([])
    setActiveCouponId(null)
  }, [])

  const value: StoreContextValue = {
    products,
    cartItems,
    cartTotals,
    cartCount,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    availableCoupons,
    activeCoupon,
    applyCoupon,
    removeCoupon,
    redeemReward,
    rewardOptions,
    transactions,
    user,
    login,
    register,
    logout,
    updateAddress,
    completeCheckout,
    searchTerm,
    setSearchTerm,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => {
  const context = useContext(StoreContext)
  if (!context) {
    throw new Error('useStore must be used within StoreProvider')
  }
  return context
}

