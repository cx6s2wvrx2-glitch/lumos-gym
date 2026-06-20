import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

export const config = { api: { bodyParser: false } };

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } });

const mapSubStatus = (s) =>
  (s === 'active' || s === 'trialing') ? 'active'
  : (s === 'canceled') ? 'cancelled'
  : (s === 'incomplete_expired') ? 'expired' : 'pending';
const freqFromSlug = (slug) =>
  slug === 'lumos-2x' ? '2x' : slug === 'lumos-3x' ? '3x' : slug === 'lumos-premium' ? 'premium' : null;

async function findMembership(priceId, amountCents) {
  if (priceId) { const { data } = await supabase.from('memberships').select('id,slug').eq('stripe_price_id', priceId).maybeSingle(); if (data) return data; }
  if (amountCents != null) { const { data } = await supabase.from('memberships').select('id,slug').eq('price_cents', amountCents).maybeSingle(); if (data) return data; }
  return null;
}
async function findProfile({ profileId, customerId, email }) {
  if (profileId) { const { data } = await supabase.from('profiles').select('id').eq('id', profileId).maybeSingle(); if (data) return data; }
  if (customerId) { const { data } = await supabase.from('profiles').select('id').eq('stripe_customer_id', customerId).maybeSingle(); if (data) return data; }
  if (email) { const { data } = await supabase.from('profiles').select('id').ilike('email', email).maybeSingle(); if (data) return data; }
  return null;
}
async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end('Method Not Allowed');

  let evt;
  try {
    const raw = await readRawBody(req);
    evt = stripe.webhooks.constructEvent(raw, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Signature failed: ${err.message}`);
  }

  const dup = await supabase.from('stripe_events').insert({ id: evt.id, type: evt.type, payload: evt });
  if (dup.error) {
    if (dup.error.code === '23505') return res.status(200).json({ duplicate: true });
    console.error('stripe_events:', dup.error);
  }

  try {
    switch (evt.type) {
      case 'checkout.session.completed': {
        const s = evt.data.object;
        const customerId = s.customer;
        const email = s.customer_details?.email || s.customer_email;
        const profileId = s.metadata?.profile_id || s.client_reference_id;
        const leadId = s.metadata?.lead_id;
        let priceId = null, amount = s.amount_total;
        try { const li = await stripe.checkout.sessions.listLineItems(s.id, { limit: 1 }); priceId = li.data?.[0]?.price?.id || null; if (amount == null) amount = li.data?.[0]?.amount_total; } catch (_) {}
        const profile = await findProfile({ profileId, customerId, email });
        const membership = await findMembership(priceId, amount);
        if (profile) await supabase.from('profiles').update({ stripe_customer_id: customerId || undefined, preferred_freq: membership ? freqFromSlug(membership.slug) : undefined }).eq('id', profile.id);
        else console.error('No profile match', { email, customerId });
        if (profile && membership && s.subscription) await supabase.from('member_memberships').upsert({ member_id: profile.id, membership_id: membership.id, status: 'active', started_at: new Date().toISOString(), stripe_subscription_id: s.subscription, stripe_checkout_session: s.id }, { onConflict: 'stripe_subscription_id' });
        const conv = { status: 'converted', converted_at: new Date().toISOString(), converted_profile_id: profile?.id || null, stripe_checkout_session_id: s.id };
        if (leadId) await supabase.from('leads').update(conv).eq('id', leadId);
        else if (email) await supabase.from('leads').update(conv).eq('status', 'pending').ilike('email', email);
        break;
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const sub = evt.data.object;
        const membership = await findMembership(sub.items?.data?.[0]?.price?.id, sub.items?.data?.[0]?.price?.unit_amount);
        const profile = await findProfile({ customerId: sub.customer });
        const row = { status: mapSubStatus(sub.status), stripe_subscription_id: sub.id, next_billing_date: sub.current_period_end ? new Date(sub.current_period_end * 1000).toISOString() : null };
        if (profile) row.member_id = profile.id;
        if (membership) row.membership_id = membership.id;
        if (sub.start_date) row.started_at = new Date(sub.start_date * 1000).toISOString();
        await supabase.from('member_memberships').upsert(row, { onConflict: 'stripe_subscription_id' });
        break;
      }
      case 'customer.subscription.deleted': {
        await supabase.from('member_memberships').update({ status: 'cancelled' }).eq('stripe_subscription_id', evt.data.object.id);
        break;
      }
      case 'invoice.paid':
      case 'invoice.payment_succeeded': {
        const inv = evt.data.object;
        const profile = await findProfile({ customerId: inv.customer });
        let membershipId = null;
        if (inv.subscription) { const { data: mm } = await supabase.from('member_memberships').select('membership_id').eq('stripe_subscription_id', inv.subscription).maybeSingle(); membershipId = mm?.membership_id || null; }
        await supabase.from('payments').upsert({ member_id: profile?.id || null, membership_id: membershipId, amount_cents: inv.amount_paid, currency: inv.currency || 'eur', status: 'paid', stripe_invoice_id: inv.id, stripe_payment_id: inv.payment_intent || null, paid_at: inv.status_transitions?.paid_at ? new Date(inv.status_transitions.paid_at * 1000).toISOString() : new Date().toISOString() }, { onConflict: 'stripe_invoice_id' });
        if (inv.subscription) await supabase.from('member_memberships').update({ status: 'active' }).eq('stripe_subscription_id', inv.subscription);
        break;
      }
      case 'invoice.payment_failed': {
        const inv = evt.data.object;
        const profile = await findProfile({ customerId: inv.customer });
        await supabase.from('payments').upsert({ member_id: profile?.id || null, amount_cents: inv.amount_due, currency: inv.currency || 'eur', status: 'failed', stripe_invoice_id: inv.id, stripe_payment_id: inv.payment_intent || null }, { onConflict: 'stripe_invoice_id' });
        if (inv.subscription) await supabase.from('member_memberships').update({ status: 'pending' }).eq('stripe_subscription_id', inv.subscription);
        break;
      }
      default: break;
    }
  } catch (err) { console.error('handler error', evt.type, err); return res.status(500).send('handler error'); }

  return res.status(200).json({ received: true });
}
