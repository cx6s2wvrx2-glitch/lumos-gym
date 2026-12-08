'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle2, Loader2, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function PaymentSuccessPage() {
  const router = useRouter()
  const supabase = createClient()
  const [state, setState] = useState<'checking' | 'active' | 'pending'>('checking')

  useEffect(() => {
    let cancelled = false
    let attempts = 0
    const maxAttempts = 15 // ~30s at 2s intervals

    const check = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data } = await supabase
            .from('member_memberships')
            .select('id')
            .eq('member_id', user.id)
            .eq('status', 'active')
            .limit(1)
          if (!cancelled && data && data.length > 0) {
            setState('active')
            setTimeout(() => { if (!cancelled) router.push('/dashboard') }, 1800)
            return
          }
        }
      } catch (e) {
        // ignore and retry
      }
      attempts++
      if (attempts >= maxAttempts) {
        if (!cancelled) setState('pending')
        return
      }
      if (!cancelled) setTimeout(check, 2000)
    }

    check()
    return () => { cancelled = true }
  }, [])

  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',display:'flex',alignItems:'center',justifyContent:'center',padding:'24px'}}>
      <div style={{textAlign:'center',maxWidth:'480px'}}>
        <div style={{color:'#22C55E',marginBottom:'24px',display:'flex',justifyContent:'center'}}>
          {state === 'checking' ? <Loader2 size={80} className="animate-spin" color="#4FD1C5" /> : <CheckCircle2 size={80} />}
        </div>

        {state === 'checking' && (
          <>
            <h1 style={{fontSize:'2rem',fontWeight:'bold',color:'#F5F5F5',marginBottom:'12px'}}>Η πληρωμή ολοκληρώθηκε!</h1>
            <p style={{color:'#888888',marginBottom:'32px'}}>Ενεργοποιούμε τη συνδρομή σου, ένα δευτερόλεπτο...</p>
          </>
        )}

        {state === 'active' && (
          <>
            <h1 style={{fontSize:'2rem',fontWeight:'bold',color:'#F5F5F5',marginBottom:'12px'}}>Η συνδρομή σου ενεργοποιήθηκε!</h1>
            <p style={{color:'#888888',marginBottom:'32px'}}>Σε μεταφέρουμε στον λογαριασμό σου...</p>
            <Link href="/dashboard" style={{background:'#4FD1C5',color:'#0A0A0A',fontWeight:'600',padding:'14px 32px',borderRadius:'12px',textDecoration:'none',display:'inline-flex',alignItems:'center',gap:'8px'}}>
              Στον λογαριασμό μου <ArrowRight size={18} />
            </Link>
          </>
        )}

        {state === 'pending' && (
          <>
            <h1 style={{fontSize:'2rem',fontWeight:'bold',color:'#F5F5F5',marginBottom:'12px'}}>Η πληρωμή ολοκληρώθηκε!</h1>
            <p style={{color:'#888888',marginBottom:'32px'}}>Η ενεργοποίηση της συνδρομής μπορεί να πάρει λίγα δευτερόλεπτα. Μπες στον λογαριασμό σου και κάνε ανανέωση αν χρειαστεί.</p>
            <Link href="/dashboard" style={{background:'#4FD1C5',color:'#0A0A0A',fontWeight:'600',padding:'14px 32px',borderRadius:'12px',textDecoration:'none',display:'inline-flex',alignItems:'center',gap:'8px'}}>
              Στον λογαριασμό μου <ArrowRight size={18} />
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
export const dynamic = 'force-dynamic'
