import type { Coupon } from '../types'

interface CouponDiscount {
  productDiscount: number
  shippingDiscount: number
  totalDiscount: number
}

export const calculateCouponDiscount = (
  coupon: Coupon | null,
  subtotal: number,
  shipping: number,
): CouponDiscount => {
  if (!coupon) {
    return { productDiscount: 0, shippingDiscount: 0, totalDiscount: 0 }
  }

  const safeSubtotal = Math.max(0, subtotal)
  const safeShipping = Math.max(0, shipping)

  if (coupon.couponType === 'shipping') {
    const shippingDiscount = coupon.value > 0 ? Math.min(safeShipping, coupon.value) : safeShipping
    return {
      productDiscount: 0,
      shippingDiscount,
      totalDiscount: shippingDiscount,
    }
  }

  if (safeSubtotal <= 0) {
    return { productDiscount: 0, shippingDiscount: 0, totalDiscount: 0 }
  }

  const maxDiscount = Math.min(safeSubtotal * 0.5, safeSubtotal)
  let productDiscount = 0

  if (coupon.couponType === 'flat') {
    productDiscount = Math.min(coupon.value, maxDiscount)
  }

  if (coupon.couponType === 'percent') {
    const percent = Math.max(0, Math.min(100, coupon.value))
    productDiscount = Math.min((safeSubtotal * percent) / 100, maxDiscount)
  }

  const rounded = Math.round(productDiscount * 100) / 100
  return {
    productDiscount: rounded,
    shippingDiscount: 0,
    totalDiscount: rounded,
  }
}

