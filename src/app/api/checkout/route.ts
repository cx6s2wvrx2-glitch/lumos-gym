export const runtime = "nodejs";
import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createAdminClient } from '@/lib/supabase/admin'

const PRICE_OVERRIDES: Record<string, number> = {
  'lumos-2x': 8500,
  'lumos-3x': 12000,
}

export async function POST(request: NextRequest) {
  try {
    const { membership_slug, member_id } = await request.json()
    const supabase = await createAdminClient()

    const { data: membership } = await supabase
      .from('memberships')
      .select('*')
      .eq('slug', membership_slug)
      .single()

    if (!membership) {
      return NextResponse.json({ error: 'Membership not found' }, { status: 200 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', member_id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 200 })
    }

    const amountCents = PRICE_OVERRIDES[membership_slug] ?? membership.price_cents
    let customerId = profile.stripe_customer_id

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: profile.email,
        name: profile.full_name,
        metadata: { member_id },
      })
      customerId = customer.id
      await supabase.from('profiles').update({ stripe_customer_id: customerId }).eq('id', member_id)
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'eur',
          product_data: { name: membership.name },
          unit_amount: amountCents,
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: process.env.NEXT_PUBLIC_APP_URL + '/payment-success?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: process.env.NEXT_PUBLIC_APP_URL + '/membership',
      metadata: { member_id, membership_id: membership.id },
    })

    await supabase.from('payments').insert({
      member_id,
      membership_id: membership.id,
      amount_cents: amountCents,
      status: 'pending',
      stripe_session_id: session.id,
    })

    return NextResponse.json({ url: session.url })
  } catch (error: any) {
    console.error('Checkout error:', error?.message)
    return NextResponse.json({ error: error?.message }, { status: 200 })
  }
}
