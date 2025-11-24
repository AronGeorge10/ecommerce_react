export type CouponType = 'flat' | 'percent' | 'shipping'

export interface Product {
  id: number
  name: string
  price: number
  description: string
  img: string
  stock: number
}

export interface PublicUser {
  id: number
  name: string
  email: string
  address: string
  rewardPoints: number
}

export interface DetailedCartItem {
  cartId: number
  productId: number
  product: Product
  quantity: number
}

export interface Coupon {
  id: number
  code: string
  couponType: CouponType
  value: number
  pointsCost: number
  expiresAt?: string
  isUsed?: boolean
}

export interface RewardOption {
  id: string
  label: string
  details: string
  points: number
  couponType: CouponType
  value: number
}

export interface RewardTransaction {
  id: number
  type: 'earn' | 'redeem'
  points: number
  description: string
  date: string
}

export interface CartTotals {
  subtotal: number
  shipping: number
  productDiscount: number
  shippingDiscount: number
  total: number
  rewardsEarned: number
}

export interface CheckoutSummary extends CartTotals {
  couponCode?: string | null
  itemCount: number
}

export interface StoreActionResult {
  ok: boolean
  message?: string
}

export interface RewardSummary {
  rewardPoints: number
  options: RewardOption[]
  transactions: RewardTransaction[]
}

