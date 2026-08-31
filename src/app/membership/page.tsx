'use client'
import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ArrowRight, Loader2, Star } from 'lucide-react'

const PLANS = [
  { slug: 'lumos-1x', name: 'LUMOS 1x', price: '50', period: '/μήνα', features: ['1 session / εβδομάδα', 'Small group (max 3)', 'Personal coaching'], featured: false },
  { slug: 'lumos-2x', name: 'LUMOS 2x', price: '85', period: '/μήνα', features: ['2 sessions / εβδομάδα', 'Small group (max 3)', 'Personal coaching'], featured: false },
  { slug: 'lumos-3x', name: 'LUMOS 3x', price: '120', period: '/μήνα', features: ['3 sessions / εβδομάδα', 'Small group (max 3)', 'Personal coaching', 'Ταχύτερα αποτελέσματα'], featured: true },
]

function MembershipForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()
  const [selected, setSelected] = useState(searchParams.get('plan') || 'lumos-3x')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [userId, setUserId] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.push('/login')
      else setUserId(data.session.user.id)
    })
  }, [])

  const handleCheckout = async () => {
    if (!userId) { setError('Κάνε login πρώτα.'); return }
    setLoading(true)
    setError('')
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ membership_slug: selected, member_id: userId }),
    })
    const data = await res.json()
    if (data.url) window.location.href = data.url
    else { setError(data.error || 'Κάτι πήγε στραβά.'); setLoading(false) }
  }

  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'24px'}}>
      <div style={{width:'100%',maxWidth:'480px'}}>
        <div style={{textAlign:'center',marginBottom:'32px'}}>
          <h1 style={{fontSize:'2rem',fontWeight:'bold',color:'#F5F5F5',marginBottom:'8px'}}>Επίλεξε Πακέτο</h1>
          <p style={{color:'#888888'}}>Μηνιαία συνδρομή</p>
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:'12px',marginBottom:'24px'}}>
          {PLANS.map(plan => (
            <button key={plan.slug} onClick={() => setSelected(plan.slug)} style={{textAlign:'left',borderRadius:'16px',padding:'20px',border:selected===plan.slug?'2px solid #D4A843':'1px solid #2A2A2A',background:selected===plan.slug?'rgba(212,168,67,0.1)':'#141414',cursor:'pointer',position:'relative'}}>
              {plan.featured && <span style={{position:'absolute',top:'12px',right:'12px',background:'#D4A843',color:'#0A0A0A',fontSize:'0.7rem',fontWeight:'bold',padding:'2px 8px',borderRadius:'999px'}}>ΔΗΜΟΦΙΛΕΣ</span>}
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:'12px'}}>
                <p style={{color:'#D4A843',fontSize:'0.875rem',fontWeight:'600',margin:0}}>{plan.name}</p>
                <div><span style={{fontSize:'1.75rem',fontWeight:'bold',color:'#F5F5F5'}}>€{plan.price}</span><span style={{color:'#888888',fontSize:'0.875rem'}}>{plan.period}</span></div>
              </div>
              <div style={{display:'flex',flexWrap:'wrap',gap:'8px'}}>
                {plan.features.map(f => <span key={f} style={{display:'flex',alignItems:'center',gap:'4px',fontSize:'0.75rem',color:'#888888'}}><Star size={12} color="#D4A843" />{f}</span>)}
              </div>
            </button>
          ))}
        </div>
        {error && <div style={{background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.2)',borderRadius:'12px',padding:'12px 16px',marginBottom:'16px'}}><p style={{color:'#F87171',fontSize:'0.875rem',margin:0}}>{error}</p></div>}
        <button onClick={handleCheckout} disabled={loading||!userId} style={{width:'100%',background:'#D4A843',color:'#0A0A0A',fontWeight:'600',padding:'16px',borderRadius:'12px',border:'none',cursor:'pointer',fontSize:'1rem',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px'}}>
          {loading ? <Loader2 size={20} /> : <>Συνέχεια στην Πληρωμή <ArrowRight size={20} /></>}
        </button>
        <p style={{textAlign:'center',color:'#888888',fontSize:'0.75rem',marginTop:'16px'}}>🔒 Ασφαλής πληρωμή μέσω Stripe</p>
      </div>
    </div>
  )
}

export default function MembershipPage() {
  return <Suspense><MembershipForm /></Suspense>
}
export const dynamic = 'force-dynamic'
