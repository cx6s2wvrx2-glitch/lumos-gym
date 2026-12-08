'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, Loader2, Send, AlertCircle, Check } from 'lucide-react'
import Link from 'next/link'

const DAY_NAMES = { 1:'Δευτέρα', 2:'Τρίτη', 3:'Τετάρτη', 4:'Πέμπτη', 5:'Παρασκευή' }

export default function RequestsPage() {
  const router = useRouter()
  const supabase = createClient()
  const [bookings, setBookings] = useState([])
  const [slots, setSlots] = useState([])
  const [myRequests, setMyRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [userId, setUserId] = useState(null)
  const [form, setForm] = useState({
    request_type: 'change',
    current_slot_id: '',
    requested_slot_id: '',
    reason: '',
  })

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const { data } = await supabase.auth.getUser()
    if (!data?.user) { router.push('/login'); return }
    setUserId(data.user.id)

    const { data: bookingsData } = await supabase
      .from('bookings')
      .select('*, slot:weekly_slots(*)')
      .eq('member_id', data.user.id)
      .eq('status', 'active')
    setBookings(bookingsData || [])

    const { data: slotsData } = await supabase
      .from('weekly_slots')
      .select('*')
      .eq('is_active', true)
      .order('day_of_week')
      .order('time_start')
    setSlots(slotsData || [])

    const { data: requestsData } = await supabase
      .from('booking_requests')
      .select('*, current_slot:weekly_slots!booking_requests_current_slot_id_fkey(*), requested_slot:weekly_slots!booking_requests_requested_slot_id_fkey(*)')
      .eq('member_id', data.user.id)
      .order('created_at', { ascending: false })
    setMyRequests(requestsData || [])
    setLoading(false)
  }

  const handleSubmit = async () => {
    if (!form.current_slot_id) { setError('Επίλεξε ώρα.'); return }
    if (form.request_type === 'change' && !form.requested_slot_id) { setError('Επίλεξε νέα ώρα.'); return }
    if (!form.reason.trim()) { setError('Γράψε τον λόγο.'); return }

    setSubmitting(true); setError(''); setSuccess('')

    const { error } = await supabase.from('booking_requests').insert({
      member_id: userId,
      request_type: form.request_type,
      current_slot_id: form.current_slot_id,
      requested_slot_id: form.request_type === 'change' ? form.requested_slot_id : null,
      reason: form.reason,
      status: 'pending',
    })

    if (error) {
      setError('Κάτι πήγε στραβά. Δοκίμασε ξανά.')
    } else {
      setSuccess('Το αίτημά σου στάλθηκε! Θα επικοινωνήσουμε μαζί σου σύντομα.')
      setForm({ request_type: 'change', current_slot_id: '', requested_slot_id: '', reason: '' })
      await loadData()
    }
    setSubmitting(false)
  }

  if (loading) return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <Loader2 size={40} color="#4FD1C5" className="animate-spin" />
    </div>
  )

  const statusLabels = { pending: 'Εκκρεμεί', approved: 'Εγκρίθηκε', rejected: 'Απορρίφθηκε' }
  const statusColors = { pending: '#F59E0B', approved: '#22C55E', rejected: '#EF4444' }

  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',padding:'24px'}}>
      <div style={{maxWidth:'600px',margin:'0 auto'}}>
        <Link href="/dashboard" style={{color:'#888888',display:'inline-flex',alignItems:'center',gap:'4px',textDecoration:'none',marginBottom:'24px'}}>
          <ArrowLeft size={16} />Πίσω στο Dashboard
        </Link>

        <h1 style={{fontSize:'2rem',fontWeight:'bold',color:'#F5F5F5',marginBottom:'8px'}}>Αίτημα Αλλαγής</h1>
        <p style={{color:'#888888',marginBottom:'32px'}}>Στείλε αίτημα για αλλαγή ή ακύρωση ώρας.</p>

        <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'24px',marginBottom:'24px'}}>
          <div style={{marginBottom:'20px'}}>
            <label style={{display:'block',color:'#888888',fontSize:'0.875rem',marginBottom:'8px'}}>Τύπος αιτήματος</label>
            <div style={{display:'flex',gap:'8px'}}>
              {[{value:'change',label:'Αλλαγή ώρας'},{value:'cancellation',label:'Ακύρωση ώρας'}].map(opt => (
                <button key={opt.value} onClick={() => setForm(f => ({...f, request_type: opt.value}))}
                  style={{flex:1,padding:'10px',borderRadius:'10px',border:form.request_type===opt.value?'2px solid #4FD1C5':'1px solid #2A2A2A',background:form.request_type===opt.value?'rgba(212,168,67,0.1)':'#141414',color:form.request_type===opt.value?'#4FD1C5':'#888888',cursor:'pointer',fontSize:'0.875rem',fontWeight:'500'}}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{marginBottom:'20px'}}>
            <label style={{display:'block',color:'#888888',fontSize:'0.875rem',marginBottom:'8px'}}>Τρέχουσα ώρα</label>
            <select value={form.current_slot_id} onChange={e => setForm(f => ({...f, current_slot_id: e.target.value}))}
              style={{width:'100%',background:'#141414',border:'1px solid #2A2A2A',borderRadius:'10px',padding:'12px',color:'#F5F5F5',fontSize:'0.875rem'}}>
              <option value="">Επίλεξε ώρα...</option>
              {bookings.map(b => (
                <option key={b.id} value={b.slot_id}>{DAY_NAMES[b.slot?.day_of_week]} {b.slot?.time_start?.substring(0,5)}</option>
              ))}
            </select>
          </div>

          {form.request_type === 'change' && (
            <div style={{marginBottom:'20px'}}>
              <label style={{display:'block',color:'#888888',fontSize:'0.875rem',marginBottom:'8px'}}>Νέα ώρα που θέλεις</label>
              <select value={form.requested_slot_id} onChange={e => setForm(f => ({...f, requested_slot_id: e.target.value}))}
                style={{width:'100%',background:'#141414',border:'1px solid #2A2A2A',borderRadius:'10px',padding:'12px',color:'#F5F5F5',fontSize:'0.875rem'}}>
                <option value="">Επίλεξε νέα ώρα...</option>
                {slots.map(s => (
                  <option key={s.id} value={s.id}>{DAY_NAMES[s.day_of_week]} {s.time_start?.substring(0,5)}</option>
                ))}
              </select>
            </div>
          )}

          <div style={{marginBottom:'20px'}}>
            <label style={{display:'block',color:'#888888',fontSize:'0.875rem',marginBottom:'8px'}}>Λόγος</label>
            <textarea value={form.reason} onChange={e => setForm(f => ({...f, reason: e.target.value}))}
              placeholder="Εξήγησε τον λόγο του αιτήματός σου..."
              style={{width:'100%',background:'#141414',border:'1px solid #2A2A2A',borderRadius:'10px',padding:'12px',color:'#F5F5F5',fontSize:'0.875rem',minHeight:'100px',resize:'none'}} />
          </div>

          {error && <div style={{background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.2)',borderRadius:'10px',padding:'12px',marginBottom:'16px',display:'flex',alignItems:'center',gap:'8px'}}><AlertCircle size={16} color="#F87171" /><p style={{color:'#F87171',fontSize:'0.875rem',margin:0}}>{error}</p></div>}
          {success && <div style={{background:'rgba(34,197,94,0.1)',border:'1px solid rgba(34,197,94,0.2)',borderRadius:'10px',padding:'12px',marginBottom:'16px',display:'flex',alignItems:'center',gap:'8px'}}><Check size={16} color="#22C55E" /><p style={{color:'#22C55E',fontSize:'0.875rem',margin:0}}>{success}</p></div>}

          <button onClick={handleSubmit} disabled={submitting}
            style={{width:'100%',background:'#4FD1C5',color:'#0A0A0A',fontWeight:'600',padding:'14px',borderRadius:'10px',border:'none',cursor:'pointer',fontSize:'1rem',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px'}}>
            {submitting ? <Loader2 size={18} className="animate-spin" /> : <><Send size={18} />Αποστολή Αιτήματος</>}
          </button>
        </div>

        {myRequests.length > 0 && (
          <div>
            <h2 style={{color:'#F5F5F5',fontWeight:'600',marginBottom:'16px'}}>Τα Αιτήματά μου</h2>
            <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
              {myRequests.map(req => (
                <div key={req.id} style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'12px',padding:'16px'}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'8px'}}>
                    <span style={{color:'#F5F5F5',fontSize:'0.875rem',fontWeight:'500'}}>{req.request_type === 'change' ? 'Αλλαγή ώρας' : 'Ακύρωση ώρας'}</span>
                    <span style={{color:statusColors[req.status],fontSize:'0.75rem',fontWeight:'600',background:`${statusColors[req.status]}20`,padding:'2px 10px',borderRadius:'999px'}}>{statusLabels[req.status]}</span>
                  </div>
                  <p style={{color:'#888888',fontSize:'0.75rem',margin:'0 0 4px'}}>
                    Από: {DAY_NAMES[req.current_slot?.day_of_week]} {req.current_slot?.time_start?.substring(0,5)}
                    {req.requested_slot && ` → ${DAY_NAMES[req.requested_slot?.day_of_week]} ${req.requested_slot?.time_start?.substring(0,5)}`}
                  </p>
                  {req.admin_notes && <p style={{color:'#4FD1C5',fontSize:'0.75rem',margin:'4px 0 0'}}>📝 {req.admin_notes}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
export const dynamic = 'force-dynamic'
