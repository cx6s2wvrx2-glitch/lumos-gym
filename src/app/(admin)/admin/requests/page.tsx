'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, Check, X, Loader2 } from 'lucide-react'
import Link from 'next/link'

const DAY_NAMES = { 1:'Δευτέρα', 2:'Τρίτη', 3:'Τετάρτη', 4:'Πέμπτη', 5:'Παρασκευή' }

export default function AdminRequestsPage() {
  const router = useRouter()
  const supabase = createClient()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)
  const [adminNote, setAdminNote] = useState({})

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const { data } = await supabase.auth.getUser()
    if (!data?.user) { router.push('/login'); return }

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
    if (profile?.role !== 'admin') { router.push('/dashboard'); return }

    const { data: requestsData } = await supabase
      .from('booking_requests')
      .select('*, profile:profiles(*), current_slot:weekly_slots!booking_requests_current_slot_id_fkey(*), requested_slot:weekly_slots!booking_requests_requested_slot_id_fkey(*)')
      .order('created_at', { ascending: false })
    setRequests(requestsData || [])
    setLoading(false)
  }

  const handleApprove = async (req) => {
    setProcessing(req.id)
    
    if (req.request_type === 'change' && req.requested_slot_id) {
      await supabase.from('bookings')
        .update({ slot_id: req.requested_slot_id })
        .eq('member_id', req.member_id)
        .eq('slot_id', req.current_slot_id)
        .eq('status', 'active')
    }

    if (req.request_type === 'cancellation') {
      await supabase.from('bookings')
        .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
        .eq('member_id', req.member_id)
        .eq('slot_id', req.current_slot_id)
        .eq('status', 'active')
    }

    await supabase.from('booking_requests')
      .update({ status: 'approved', admin_notes: adminNote[req.id] || null, resolved_at: new Date().toISOString() })
      .eq('id', req.id)

    await loadData()
    setProcessing(null)
  }

  const handleReject = async (req) => {
    setProcessing(req.id)
    await supabase.from('booking_requests')
      .update({ status: 'rejected', admin_notes: adminNote[req.id] || null, resolved_at: new Date().toISOString() })
      .eq('id', req.id)
    await loadData()
    setProcessing(null)
  }

  if (loading) return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <Loader2 size={40} color="#D4A843" className="animate-spin" />
    </div>
  )

  const pending = requests.filter(r => r.status === 'pending')
  const resolved = requests.filter(r => r.status !== 'pending')

  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',padding:'24px'}}>
      <div style={{maxWidth:'800px',margin:'0 auto'}}>
        <Link href="/admin" style={{color:'#888888',display:'inline-flex',alignItems:'center',gap:'4px',textDecoration:'none',marginBottom:'24px'}}>
          <ArrowLeft size={16} />Πίσω στο Admin
        </Link>

        <h1 style={{fontSize:'2rem',fontWeight:'bold',color:'#F5F5F5',marginBottom:'32px'}}>
          Αιτήματα {pending.length > 0 && <span style={{background:'#EF4444',color:'white',fontSize:'1rem',padding:'2px 10px',borderRadius:'999px',marginLeft:'8px'}}>{pending.length}</span>}
        </h1>

        {pending.length === 0 && (
          <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'32px',textAlign:'center',marginBottom:'24px'}}>
            <p style={{color:'#888888'}}>Δεν υπάρχουν εκκρεμή αιτήματα.</p>
          </div>
        )}

        {pending.map(req => (
          <div key={req.id} style={{background:'#1C1C1C',border:'1px solid #D4A843',borderRadius:'16px',padding:'20px',marginBottom:'12px'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'12px'}}>
              <div>
                <span style={{background:'rgba(212,168,67,0.2)',color:'#D4A843',fontSize:'0.75rem',fontWeight:'600',padding:'2px 10px',borderRadius:'999px'}}>{req.request_type === 'change' ? 'Αλλαγή ώρας' : 'Ακύρωση ώρας'}</span>
                <p style={{color:'#F5F5F5',fontWeight:'600',margin:'8px 0 4px'}}>{req.profile?.full_name}</p>
                <p style={{color:'#888888',fontSize:'0.875rem',margin:0}}>{req.profile?.email}</p>
              </div>
              <p style={{color:'#888888',fontSize:'0.75rem'}}>{new Date(req.created_at).toLocaleDateString('el-GR')}</p>
            </div>

            <div style={{background:'#141414',borderRadius:'10px',padding:'12px',marginBottom:'12px'}}>
              <p style={{color:'#888888',fontSize:'0.875rem',margin:'0 0 4px'}}>
                <span style={{color:'#F5F5F5'}}>Από:</span> {DAY_NAMES[req.current_slot?.day_of_week]} {req.current_slot?.time_start?.substring(0,5)}
              </p>
              {req.requested_slot && (
                <p style={{color:'#888888',fontSize:'0.875rem',margin:'0 0 4px'}}>
                  <span style={{color:'#F5F5F5'}}>Προς:</span> {DAY_NAMES[req.requested_slot?.day_of_week]} {req.requested_slot?.time_start?.substring(0,5)}
                </p>
              )}
              <p style={{color:'#888888',fontSize:'0.875rem',margin:0}}>
                <span style={{color:'#F5F5F5'}}>Λόγος:</span> {req.reason}
              </p>
            </div>

            <textarea
              value={adminNote[req.id] || ''}
              onChange={e => setAdminNote(n => ({...n, [req.id]: e.target.value}))}
              placeholder="Σημείωση admin (προαιρετικό)..."
              style={{width:'100%',background:'#141414',border:'1px solid #2A2A2A',borderRadius:'10px',padding:'10px',color:'#F5F5F5',fontSize:'0.875rem',minHeight:'60px',resize:'none',marginBottom:'12px'}}
            />

            <div style={{display:'flex',gap:'8px'}}>
              <button onClick={() => handleApprove(req)} disabled={processing===req.id}
                style={{flex:1,background:'#22C55E',color:'white',fontWeight:'600',padding:'10px',borderRadius:'10px',border:'none',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:'6px'}}>
                {processing===req.id ? <Loader2 size={16} className="animate-spin" /> : <><Check size={16} />Έγκριση</>}
              </button>
              <button onClick={() => handleReject(req)} disabled={processing===req.id}
                style={{flex:1,background:'#EF4444',color:'white',fontWeight:'600',padding:'10px',borderRadius:'10px',border:'none',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',gap:'6px'}}>
                {processing===req.id ? <Loader2 size={16} className="animate-spin" /> : <><X size={16} />Απόρριψη</>}
              </button>
            </div>
          </div>
        ))}

        {resolved.length > 0 && (
          <div style={{marginTop:'32px'}}>
            <h2 style={{color:'#888888',fontSize:'1rem',fontWeight:'600',marginBottom:'12px'}}>Επιλυμένα</h2>
            {resolved.map(req => (
              <div key={req.id} style={{background:'#141414',border:'1px solid #2A2A2A',borderRadius:'12px',padding:'16px',marginBottom:'8px',opacity:0.7}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <div>
                    <p style={{color:'#F5F5F5',fontSize:'0.875rem',fontWeight:'500',margin:'0 0 4px'}}>{req.profile?.full_name} — {req.request_type === 'change' ? 'Αλλαγή' : 'Ακύρωση'}</p>
                    <p style={{color:'#888888',fontSize:'0.75rem',margin:0}}>{DAY_NAMES[req.current_slot?.day_of_week]} {req.current_slot?.time_start?.substring(0,5)}</p>
                  </div>
                  <span style={{color:req.status==='approved'?'#22C55E':'#EF4444',fontSize:'0.75rem',fontWeight:'600'}}>
                    {req.status==='approved'?'✓ Εγκρίθηκε':'✗ Απορρίφθηκε'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
