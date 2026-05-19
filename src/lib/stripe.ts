import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-04-30.basil',
  typescript: true,
})

export const formatPrice = (cents: number, currency = 'eur') => {
  return new Intl.NumberFormat('el-GR', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(cents / 100)
}
