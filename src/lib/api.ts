import type {
  Coupon,
  DetailedCartItem,
  Product,
  PublicUser,
  RewardOption,
  RewardTransaction,
  StoreActionResult,
} from '../types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

type HttpMethod = 'GET' | 'POST'

interface RequestOptions {
  method?: HttpMethod
  body?: Record<string, unknown>
  params?: Record<string, string | number | undefined>
}

const normalizeBase = API_BASE_URL.replace(/\/$/, '')

const buildUrl = (path: string, params?: Record<string, string | number | undefined>) => {
  const base =
    normalizeBase.startsWith('http') || typeof window === 'undefined'
      ? normalizeBase || 'http://localhost'
      : `${window.location.origin}${normalizeBase}`
  const url = new URL(`${base}${path}`)
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value))
      }
    })
  }
  return url.toString()
}

const request = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const url = buildUrl(path, options.params)
  const response = await fetch(url, {
    method: options.method ?? 'GET',
    headers: { 'Content-Type': 'application/json' },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.error ?? 'Request failed')
  }
  return data as T
}

export const apiClient = {
  fetchProducts: async (): Promise<Product[]> => {
    const data = await request<{ products: Product[] }>('/products.php')
    return data.products
  },
  login: async (email: string, password: string): Promise<PublicUser> => {
    const data = await request<{ user: PublicUser }>('/login.php', {
      method: 'POST',
      body: { email, password },
    })
    return data.user
  },
  register: async (payload: { name: string; email: string; password: string; address: string }): Promise<PublicUser> => {
    const data = await request<{ user: PublicUser }>('/register.php', {
      method: 'POST',
      body: payload,
    })
    return data.user
  },
  fetchCart: async (userId: number): Promise<DetailedCartItem[]> => {
    const data = await request<{ items: DetailedCartItem[] }>('/cart.php', {
      params: { user_id: userId },
    })
    return data.items
  },
  addToCart: async (userId: number, productId: number, quantity: number): Promise<DetailedCartItem[]> => {
    const data = await request<{ items: DetailedCartItem[] }>('/cart.php', {
      method: 'POST',
      body: { user_id: userId, action: 'add', product_id: productId, quantity },
    })
    return data.items
  },
  updateCart: async (userId: number, productId: number, quantity: number): Promise<DetailedCartItem[]> => {
    const data = await request<{ items: DetailedCartItem[] }>('/cart.php', {
      method: 'POST',
      body: { user_id: userId, action: 'update', product_id: productId, quantity },
    })
    return data.items
  },
  removeFromCart: async (userId: number, productId: number): Promise<DetailedCartItem[]> => {
    const data = await request<{ items: DetailedCartItem[] }>('/cart.php', {
      method: 'POST',
      body: { user_id: userId, action: 'remove', product_id: productId },
    })
    return data.items
  },
  clearCart: async (userId: number): Promise<void> => {
    await request('/cart.php', { method: 'POST', body: { user_id: userId, action: 'clear' } })
  },
  fetchCoupons: async (userId: number): Promise<Coupon[]> => {
    const data = await request<{ coupons: Coupon[] }>('/coupons.php', { params: { user_id: userId } })
    return data.coupons
  },
  fetchRewards: async (
    userId: number,
  ): Promise<{ rewardPoints: number; options: RewardOption[]; transactions: RewardTransaction[] }> => {
    return request('/rewards.php', { params: { user_id: userId } })
  },
  redeemReward: async (
    userId: number,
    optionId: string,
  ): Promise<{ coupon: Coupon; rewardPoints: number; transactions: RewardTransaction[] }> => {
    return request('/rewards.php', { method: 'POST', body: { user_id: userId, option_id: optionId } })
  },
  updateAddress: async (userId: number, address: string): Promise<StoreActionResult> => {
    await request('/profile.php', { method: 'POST', body: { user_id: userId, address } })
    return { ok: true, message: 'Address updated successfully.' }
  },
  fetchProfile: async (userId: number): Promise<PublicUser> => {
    const data = await request<{ user: PublicUser }>('/profile.php', { params: { user_id: userId } })
    return data.user
  },
  checkout: async (
    userId: number,
    couponId?: number,
  ): Promise<{ summary: { subtotal: number; shipping: number; productDiscount: number; shippingDiscount: number; total: number; rewardsEarned: number; couponCode?: string | null; itemCount: number }; rewardPoints: number }> => {
    return request('/checkout.php', {
      method: 'POST',
      body: { user_id: userId, coupon_id: couponId ?? null },
    })
  },
}

