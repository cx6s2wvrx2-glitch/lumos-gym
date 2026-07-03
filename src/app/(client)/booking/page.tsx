'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Check, Loader2, AlertCircle, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'

const DAY_NAMES = { 0:'Κυριακή', 1:'Δευτέρα', 2:'Τρίτη', 3:'Τετάρτη', 4:'Πέμπτη', 5:'Παρασκευή', 6:'Σάββατο' }
const DAY_NAMES_SHORT = { 0:'ΚΥΡ', 1:'ΔΕΥ', 2:'ΤΡΙ', 3:'ΤΕΤ', 4:'ΠΕΜ', 5:'ΠΑΡ', 6:'ΣΑΒ' }
const MONTH_NAMES = ['Ιανουάριος','Φεβρουάριος','Μάρτιος','Απρίλιος','Μάιος','Ιούνιος','Ιούλιος','Αύγουστος','Σεπτέμβριος','Οκτώβριος','Νοέμβριος','Δεκέμβριος']
const GREEK_HOLIDAYS = ['01-01','01-06','03-25','04-18','04-21','05-01','06-09','08-15','10-28','12-25','12-26']

// Format a Date as YYYY-MM-DD using LOCAL date parts (avoids UTC off-by-one shift)
function toDateStr(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function isHoliday(date: Date) {
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  return GREEK_HOLIDAYS.includes(`${mm}-${dd}`)
}

function isWeekend(date: Date) {
  return date.getDay() === 0 || date.getDay() === 6
}

function isAvailable(date: Date) {
  return !isWeekend(date) && !isHoliday(date)
}

export default function BookingPage() {
  const router = useRouter()
  const supabase = createClient()
  const [slots, setSlots] = useState<any[]>([])
  const [myBookings, setMyBookings] = useState<any[]>([])
  const [maxSlots, setMaxSlots] = useState(0)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [userId, setUserId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [currentMonth, setCurrentMonth] = useState(new Date())

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const { data } = await supabase.auth.getUser()
    if (!data?.user) { router.push('/login'); return }
    setUserId(data.user.id)

    const { data: mm } = await supabase
      .from('member_memberships')
      .select('*, membership:memberships(*)')
      .eq('member_id', data.user.id)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (!mm) { router.push('/membership'); return }
    setMaxSlots(mm?.membership?.sessions_per_week || 3)

    const { data: slotsData } = await supabase
      .from('weekly_slots')
      .select('*')
      .eq('is_active', true)
      .order('time_start')

    setSlots(slotsData || [])

    const { data: bookingsData } = await supabase
      .from('bookings')
      .select('*, slot:weekly_slots(*)')
      .eq('member_id', data.user.id)
      .eq('status', 'active')

    setMyBookings(bookingsData || [])
    setLoading(false)
  }

  const handleBook = async (slotId: string, date: Date) => {
    const dateStr = toDateStr(date)
    setBooking(`${slotId}-${dateStr}`)
    setError('')
    setSuccess('')

    const { error } = await supabase.from('bookings').insert({
      member_id: userId,
      slot_id: slotId,
      session_date: dateStr,
      status: 'active',
    })

    if (error) {
      if (error.code === '23505') setError('Έχεις ήδη κλείσει αυτή την ώρα.')
      else if ((error.message || '').includes('SLOT_FULL')) setError('Αυτή η ώρα είναι γεμάτη. Διάλεξε άλλη ώρα.')
      else if ((error.message || '').includes('NO_MEMBERSHIP')) setError('Χρειάζεσαι ενεργή συνδρομή για να κλείσεις ώρα.')
      else setError('Κάτι πήγε στραβά.')
    } else {
      setSuccess('Η ώρα κλείστηκε! ✓')
      await loadData()
    }
    setBooking(null)
  }

  const handleCancel = async (bookingId: string) => {
    setBooking(bookingId)
    await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', bookingId)
    setSuccess('Η ώρα ακυρώθηκε.')
    await loadData()
    setBooking(null)
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const days = []
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startOffset = (firstDay.getDay() + 6) % 7
    for (let i = 0; i < startOffset; i++) days.push(null)
    for (let d = 1; d <= lastDay.getDate(); d++) days.push(new Date(year, month, d))
    return days
  }

  const getSlotsForDay = (date: Date) => {
    const dayOfWeek = date.getDay()
    return slots.filter(s => s.day_of_week === dayOfWeek)
  }

  const getBookingForSlotDate = (slotId: string, date: Date) => {
    const dateStr = toDateStr(date)
    return myBookings.find(b => b.slot_id === slotId && b.session_date === dateStr)
  }

  const getBookingsForDate = (date: Date) => {
    const dateStr = toDateStr(date)
    return myBookings.filter(b => b.session_date === dateStr && b.status === 'active')
  }

  if (loading) return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <Loader2 size={40} color="#D4A843" className="animate-spin" />
    </div>
  )

  const days = getDaysInMonth(currentMonth)
  const today = new Date()
  today.setHours(0,0,0,0)

  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',padding:'24px'}}>
      <div style={{maxWidth:'900px',margin:'0 auto'}}>
        <Link href="/dashboard" style={{color:'#888888',display:'inline-flex',alignItems:'center',gap:'4px',textDecoration:'none',marginBottom:'24px'}}>
          <ArrowLeft size={16} />Πίσω
        </Link>

        <h1 style={{fontSize:'2rem',fontWeight:'bold',color:'#F5F5F5',marginBottom:'8px'}}>Κλείσε τις Προπονήσεις σου</h1>
        <p style={{color:'#888888',marginBottom:'24px'}}>Επίλεξε ημέρα και ώρα για τον μήνα</p>

        {error && <div style={{background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.2)',borderRadius:'12px',padding:'12px 16px',marginBottom:'16px',display:'flex',alignItems:'center',gap:'8px'}}><AlertCircle size={16} color="#F87171" /><p style={{color:'#F87171',fontSize:'0.875rem',margin:0}}>{error}</p></div>}
        {success && <div style={{background:'rgba(34,197,94,0.1)',border:'1px solid rgba(34,197,94,0.2)',borderRadius:'12px',padding:'12px 16px',marginBottom:'16px',display:'flex',alignItems:'center',gap:'8px'}}><Check size={16} color="#22C55E" /><p style={{color:'#22C55E',fontSize:'0.875rem',margin:0}}>{success}</p></div>}

        <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'24px',marginBottom:'24px'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'20px'}}>
            <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth()-1))} style={{background:'#141414',border:'1px solid #2A2A2A',borderRadius:'8px',padding:'8px',cursor:'pointer',color:'#F5F5F5',display:'flex'}}>
              <ChevronLeft size={20} />
            </button>
            <h2 style={{color:'#F5F5F5',fontWeight:'600',fontSize:'1.25rem'}}>{MONTH_NAMES[currentMonth.getMonth()]} {currentMonth.getFullYear()}</h2>
            <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth()+1))} style={{background:'#141414',border:'1px solid #2A2A2A',borderRadius:'8px',padding:'8px',cursor:'pointer',color:'#F5F5F5',display:'flex'}}>
              <ChevronRight size={20} />
            </button>
          </div>

          <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:'4px',marginBottom:'8px'}}>
            {['ΔΕΥ','ΤΡΙ','ΤΕΤ','ΠΕΜ','ΠΑΡ','ΣΑΒ','ΚΥΡ'].map(d => (
              <div key={d} style={{textAlign:'center',color:'#888888',fontSize:'0.75rem',fontWeight:'600',padding:'4px'}}>{d}</div>
            ))}
          </div>

          <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:'4px'}}>
            {days.map((day, i) => {
              if (!day) return <div key={i} />
              const available = isAvailable(day)
              const isPast = day < today
              const isSelected = selectedDate?.toDateString() === day.toDateString()
              const dayBookings = getBookingsForDate(day)
              const hasBookings = dayBookings.length > 0

              return (
                <button key={i} onClick={() => available && !isPast && setSelectedDate(day)}
                  disabled={!available || isPast}
                  style={{
                    padding:'8px 4px',borderRadius:'8px',textAlign:'center',
                    border: isSelected ? '2px solid #D4A843' : hasBookings ? '1px solid #22C55E' : '1px solid transparent',
                    background: isSelected ? 'rgba(212,168,67,0.2)' : hasBookings ? 'rgba(34,197,94,0.1)' : 'transparent',
                    cursor: available && !isPast ? 'pointer' : 'not-allowed',
                    opacity: isPast || !available ? 0.3 : 1,
                  }}>
                  <span style={{color: isSelected ? '#D4A843' : hasBookings ? '#22C55E' : '#F5F5F5', fontSize:'0.875rem', fontWeight: isSelected ? '700' : '400'}}>
                    {day.getDate()}
                  </span>
                  {hasBookings && <div style={{width:'4px',height:'4px',background:'#22C55E',borderRadius:'50%',margin:'2px auto 0'}} />}
                  {isHoliday(day) && <div style={{fontSize:'0.5rem',color:'#EF4444'}}>αργία</div>}
                </button>
              )
            })}
          </div>
        </div>

        {selectedDate && (
          <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'24px'}}>
            <h3 style={{color:'#D4A843',fontWeight:'600',marginBottom:'16px'}}>
              {DAY_NAMES[selectedDate.getDay()]} {selectedDate.getDate()} {MONTH_NAMES[selectedDate.getMonth()]}
            </h3>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))',gap:'8px'}}>
              {getSlotsForDay(selectedDate).map(slot => {
                const booking = getBookingForSlotDate(slot.id, selectedDate)
                const isLoading = booking ? booking === slot.id : false

                return (
                  <button key={slot.id}
                    onClick={() => booking ? handleCancel(booking.id) : handleBook(slot.id, selectedDate)}
                    style={{
                      padding:'16px',borderRadius:'12px',textAlign:'left',
                      border: booking ? '2px solid #D4A843' : '1px solid #2A2A2A',
                      background: booking ? 'rgba(212,168,67,0.15)' : '#141414',
                      cursor:'pointer',
                    }}>
                    <p style={{color: booking ? '#D4A843' : '#F5F5F5',fontWeight:'700',fontSize:'1.25rem',margin:'0 0 4px'}}>
                      {slot.time_start?.substring(0,5)}
                    </p>
                    {booking
                      ? <p style={{color:'#D4A843',fontSize:'0.7rem',margin:0,fontWeight:'600'}}>✓ Κλεισμένο — Πάτα για ακύρωση</p>
                      : <p style={{color:'#22C55E',fontSize:'0.7rem',margin:0}}>● Διαθέσιμο</p>
                    }
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {myBookings.filter(b => b.status === 'active').length > 0 && (
          <div style={{marginTop:'24px',background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'24px'}}>
            <h3 style={{color:'#F5F5F5',fontWeight:'600',marginBottom:'16px'}}>Οι Προπονήσεις μου αυτόν τον μήνα</h3>
            <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
              {myBookings
                .filter(b => b.status === 'active')
                .sort((a,b) => new Date(a.session_date).getTime() - new Date(b.session_date).getTime())
                .map(b => (
                  <div key={b.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',background:'#141414',borderRadius:'10px',padding:'12px 16px'}}>
                    <div>
                      <p style={{color:'#F5F5F5',fontWeight:'500',margin:'0 0 2px'}}>
                        {new Date(b.session_date + 'T00:00:00').toLocaleDateString('el-GR', {weekday:'long',day:'numeric',month:'long'})}
                      </p>
                      <p style={{color:'#D4A843',fontSize:'0.875rem',margin:0}}>{b.slot?.time_start?.substring(0,5)}</p>
                    </div>
                    <button onClick={() => handleCancel(b.id)}
                      style={{color:'#EF4444',background:'transparent',border:'1px solid rgba(239,68,68,0.3)',borderRadius:'8px',padding:'4px 12px',cursor:'pointer',fontSize:'0.75rem'}}>
                      Ακύρωση
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        <div style={{marginTop:'24px',background:'rgba(212,168,67,0.05)',border:'1px solid rgba(212,168,67,0.2)',borderRadius:'12px',padding:'16px'}}>
          <p style={{color:'#D4A843',fontSize:'0.75rem',fontWeight:'600',marginBottom:'4px'}}>📌 Σημαντικό</p>
          <p style={{color:'#888888',fontSize:'0.75rem',lineHeight:'1.5',margin:0}}>Κλείσε τις προπονήσεις σου για όλο τον μήνα. Σε αργίες δεν γίνονται μαθήματα. Για αλλαγές στέλνεις αίτημα.</p>
        </div>
      </div>
    </div>
  )
}
