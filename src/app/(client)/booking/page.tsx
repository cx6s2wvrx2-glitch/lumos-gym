'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Check, Loader2, AlertCircle, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

const DAY_NAMES = { 1:'Δευτέρα', 2:'Τρίτη', 3:'Τετάρτη', 4:'Πέμπτη', 5:'Παρασκευή' }

export default function BookingPage() {
  const router = useRouter()
  const supabase = createClient()
  const [slots, setSlots] = useState([])
  const [myBookings, setMyBookings] = useState([])
  const [membership, setMembership] = useState(null)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [user, setUser] = useState(null)

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.push('/login'); return }
    setUser(session.user)

    const { data: mm } = await supabase
      .from('member_memberships')
      .select('*, membership:memberships(*)')
      .eq('member_id', session.user.id)
      .eq('status', 'active')
      .single()

    if (!mm) { router.push('/membership'); return }
    setMembership(mm)

    const { data: slotsData } = await supabase
      .from('slot_availability')
      .select('*')
      .eq('is_active', true)
      .order('day_of_week')
      .order('time_start')

    setSlots(slotsData || [])

    const { data: bookingsData } = await supabase
      .from('bookings')
      .select('slot_id')
      .eq('member_id', session.user.id)
      .eq('status', 'active')

    setMyBookings(bookingsData?.map(b => b.slot_id) || [])
    setLoading(false)
  }

  const handleBook = async (slotId) => {
    setBooking(slotId); setError(''); setSuccess('')
    const { data, error } = await supabase.rpc('book_slot', {
      p_member_id: user.id,
      p_slot_id: slotId,
    })
    if (error || !data?.success) {
      const msg = data?.error || error?.message || 'Κάτι πήγε στραβά.'
      if (msg.includes('limit')) setError('Έχεις φτάσει τον μέγιστο αριθμό ωρών για το πακέτο σου.')
      else if (msg.includes('full')) setError('Αυτή η ώρα είναι πλήρης.')
      else setError(msg)
    } else {
      setSuccess('Η ώρα κλείστηκε επιτυχώς! ✓')
      await loadData()
    }
    setBooking(null)
  }

  const handleCancel = async (slotId) => {
    setBooking(slotId); setError(''); setSuccess('')
    await supabase.from('bookings')
      .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
      .eq('member_id', user.id)
      .eq('slot_id', slotId)
    setSuccess('Η ώρα ακυρώθηκε.')
    await loadData()
    setBooking(null)
  }

  if (loading) return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <Loader2 size={40} color="#D4A843" className="animate-spin" />
    </div>
  )

  const maxSlots = membership?.membership?.sessions_per_week || 0
  const slotsByDay = slots.reduce((acc, slot) => {
    if (!acc[slot.day_of_week]) acc[slot.day_of_week] = []
    acc[slot.day_of_week].push(slot)
    return acc
  }, {})

  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',padding:'24px'}}>
      <div style={{maxWidth:'800px',margin:'0 auto'}}>
        <div style={{display:'flex',alignItems:'center',gap:'16px',marginBottom:'32px'}}>
          <Link href="/dashboard" style={{color:'#888888',display:'flex',alignItems:'center',gap:'4px',textDecoration:'none'}}>
            <ArrowLeft size={16} />Πίσω
          </Link>
        </div>

        <div style={{marginBottom:'32px'}}>
          <h1 style={{fontSize:'2rem',fontWeight:'bold',color:'#F5F5F5',marginBottom:'8px'}}>Κλείσε τις Ώρες σου</h1>
          <div style={{display:'inline-flex',alignItems:'center',gap:'12px',background:'rgba(212,168,67,0.1)',border:'1px solid rgba(212,168,67,0.2)',borderRadius:'8px',padding:'8px 16px'}}>
            <span style={{color:'#D4A843',fontSize:'0.875rem',fontWeight:'600'}}>{membership?.membership?.name}</span>
            <span style={{color:'#888888',fontSize:'0.875rem'}}>{myBookings.length}/{maxSlots} ώρες επιλεγμένες</span>
          </div>
        </div>

        {error && (
          <div style={{background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.2)',borderRadius:'12px',padding:'12px 16px',marginBottom:'16px',display:'flex',alignItems:'center',gap:'8px'}}>
            <AlertCircle size={16} color="#F87171" />
            <p style={{color:'#F87171',fontSize:'0.875rem',margin:0}}>{error}</p>
          </div>
        )}
        {success && (
          <div style={{background:'rgba(34,197,94,0.1)',border:'1px solid rgba(34,197,94,0.2)',borderRadius:'12px',padding:'12px 16px',marginBottom:'16px',display:'flex',alignItems:'center',gap:'8px'}}>
            <Check size={16} color="#22C55E" />
            <p style={{color:'#22C55E',fontSize:'0.875rem',margin:0}}>{success}</p>
          </div>
        )}

        <div style={{display:'flex',flexDirection:'column',gap:'32px'}}>
          {[1,2,3,4,5].map(day => (
            <div key={day}>
              <h3 style={{color:'#D4A843',fontSize:'1rem',fontWeight:'600',marginBottom:'12px',textTransform:'uppercase',letterSpacing:'0.05em'}}>{DAY_NAMES[day]}</h3>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))',gap:'8px'}}>
                {(slotsByDay[day] || []).map((slot) => {
                  const isBooked = myBookings.includes(slot.id)
                  const isFull = slot.availability_status === 'full' && !isBooked
                  const isNearlyFull = slot.availability_status === 'nearly_full'
                  const isLoading = booking === slot.id
                  const cantBook = !isBooked && myBookings.length >= maxSlots

                  return (
                    <button key={slot.id}
                      onClick={() => isBooked ? handleCancel(slot.id) : handleBook(slot.id)}
                      disabled={isFull || isLoading || cantBook}
                      style={{
                        padding:'16px',borderRadius:'12px',textAlign:'left',
                        border: isBooked ? '2px solid #D4A843' : isFull ? '1px solid #1A1A1A' : '1px solid #2A2A2A',
                        background: isBooked ? 'rgba(212,168,67,0.15)' : isFull ? '#0F0F0F' : '#141414',
                        cursor: isFull || cantBook ? 'not-allowed' : 'pointer',
                        opacity: isFull ? 0.4 : cantBook && !isBooked ? 0.5 : 1,
                        transition:'all 0.2s',
                      }}>
                      {isLoading ? (
                        <div style={{display:'flex',justifyContent:'center'}}><Loader2 size={20} color="#D4A843" className="animate-spin" /></div>
                      ) : (
                        <>
                          <p style={{color:isBooked?'#D4A843':'#F5F5F5',fontWeight:'700',fontSize:'1.25rem',margin:'0 0 6px'}}>{slot.time_start?.substring(0,5)}</p>
                          <p style={{fontSize:'0.7rem',margin:'0 0 2px',color:isFull?'#EF4444':isNearlyFull?'#F59E0B':'#22C55E'}}>
                            {isFull ? '● Πλήρες' : isNearlyFull ? '● Σχεδόν πλήρες' : '● Διαθέσιμο'}
                          </p>
                          <p style={{color:'#888888',fontSize:'0.7rem',margin:0}}>{slot.booked_count}/{slot.capacity} θέσεις</p>
                          {isBooked && <p style={{color:'#D4A843',fontSize:'0.7rem',margin:'6px 0 0',fontWeight:'700'}}>✓ Κλεισμένο — Πάτα για ακύρωση</p>}
                        </>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <div style={{marginTop:'32px',background:'rgba(212,168,67,0.05)',border:'1px solid rgba(212,168,67,0.2)',borderRadius:'12px',padding:'16px'}}>
          <p style={{color:'#D4A843',fontSize:'0.75rem',fontWeight:'600',marginBottom:'4px'}}>📌 Σημαντικό</p>
          <p style={{color:'#888888',fontSize:'0.75rem',lineHeight:'1.5',margin:0}}>Οι ώρες είναι σταθερές και εβδομαδιαίες. Για αλλαγές, στέλνεις αίτημα προς έγκριση από το dashboard σου.</p>
        </div>
      </div>
    </div>
  )
}
