import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createAdminClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  let event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature!,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = await createAdminClient()

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as any
    const { member_id, membership_id } = session.metadata

    await supabase
      .from('payments')
      .update({ status: 'paid', paid_at: new Date().toISOString(), stripe_payment_id: session.payment_intent })
      .eq('stripe_session_id', session.id)

    await supabase
      .from('member_memberships')
      .update({
        status: 'active',
        started_at: new Date().toISOString(),
        next_billing_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        stripe_subscription_id: session.subscription,
      })
      .eq('member_id', member_id)
      .eq('membership_id', membership_id)
  }

  if (event.type === 'invoice.payment_failed') {
    const invoice = event.data.object as any
    const customerId = invoice.customer

    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('stripe_customer_id', customerId)
      .single()

    if (profile) {
      await supabase
        .from('member_memberships')
        .update({ status: 'expired' })
        .eq('member_id', profile.id)
        .eq('status', 'active')
    }
  }

  return NextResponse.json({ received: true })
}
