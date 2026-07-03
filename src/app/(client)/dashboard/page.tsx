'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Calendar, CreditCard, LogOut, Plus, Loader2, Clock } from 'lucide-react'

const DAY_NAMES = { 1:'Δευτέρα', 2:'Τρίτη', 3:'Τετάρτη', 4:'Πέμπτη', 5:'Παρασκευή' }

export default function DashboardPage() {
  const router = useRouter()
  const supabase = createClient()
  const [profile, setProfile] = useState(null)
  const [membership, setMembership] = useState(null)
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.push('/login'); return }

    const { data: profileData } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
    setProfile(profileData)

    const { data: mm } = await supabase
      .from('member_memberships')
      .select('*, membership:memberships(*)')
      .eq('member_id', session.user.id)
      .eq('status', 'active')
      .single()
    setMembership(mm)

    const { data: bookingsData } = await supabase
      .from('bookings')
      .select('*, slot:weekly_slots(*)')
      .eq('member_id', session.user.id)
      .eq('status', 'active')
    setBookings(bookingsData || [])
    setLoading(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  // Hand off the current login to the separate LUMOS apps so no second sign-in is needed.
  const openApp = (baseUrl) => {
    const win = window.open('about:blank', '_blank')
    supabase.auth.getSession().then(({ data: { session } }) => {
      let url = baseUrl
      if (session?.access_token && session?.refresh_token) {
        const hash = new URLSearchParams({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
          expires_in: String(session.expires_in ?? 3600),
          token_type: 'bearer',
          type: 'magiclink',
        }).toString()
        url = baseUrl + '/#' + hash
      }
      if (win) { win.location.href = url } else { window.location.href = url }
    })
  }

  if (loading) return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <Loader2 size={40} color="#D4A843" className="animate-spin" />
    </div>
  )

  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A'}}>
      <nav style={{borderBottom:'1px solid #2A2A2A',padding:'16px 24px',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <span style={{color:'#D4A843',fontWeight:'bold',fontSize:'1.25rem',letterSpacing:'0.1em'}}>LUMOS GYM</span>
        <div style={{display:'flex',alignItems:'center',gap:'16px'}}>
          <span style={{color:'#888888',fontSize:'0.875rem'}}>{profile?.full_name}</span>
          <button onClick={handleLogout} style={{background:'transparent',border:'none',cursor:'pointer',color:'#888888',display:'flex',alignItems:'center',gap:'4px'}}>
            <LogOut size={16} /><span style={{fontSize:'0.875rem'}}>Έξοδος</span>
          </button>
        </div>
      </nav>

      <div style={{maxWidth:'800px',margin:'0 auto',padding:'32px 24px'}}>
        <h1 style={{fontSize:'1.75rem',fontWeight:'bold',color:'#F5F5F5',marginBottom:'24px'}}>
          Καλώς ήρθες, {profile?.full_name?.split(' ')[0]}! 👋
        </h1>

        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'16px',marginBottom:'24px'}}>
          <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'20px'}}>
            <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'12px'}}>
              <CreditCard size={18} color="#D4A843" />
              <span style={{color:'#888888',fontSize:'0.875rem'}}>Η Συνδρομή μου</span>
            </div>
            {membership ? (
              <>
                <p style={{color:'#D4A843',fontWeight:'700',fontSize:'1.25rem',margin:'0 0 4px'}}>{membership.membership?.name}</p>
                <p style={{color:'#22C55E',fontSize:'0.875rem',margin:'0 0 4px'}}>✓ Ενεργή</p>
                {membership.next_billing_date && (
                  <p style={{color:'#888888',fontSize:'0.75rem',margin:0}}>
                    Επόμενη χρέωση: {new Date(membership.next_billing_date).toLocaleDateString('el-GR')}
                  </p>
                )}
              </>
            ) : (
              <>
                <p style={{color:'#888888',margin:'0 0 12px',fontSize:'0.875rem'}}>Δεν έχεις ενεργή συνδρομή</p>
                <Link href="/membership" style={{color:'#D4A843',fontSize:'0.875rem',fontWeight:'600',textDecoration:'none'}}>Επίλεξε πακέτο →</Link>
              </>
            )}
          </div>

          <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'20px'}}>
            <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'12px'}}>
              <Calendar size={18} color="#D4A843" />
              <span style={{color:'#888888',fontSize:'0.875rem'}}>Οι Προπονήσεις μου</span>
            </div>
            <p style={{color:'#F5F5F5',fontWeight:'700',fontSize:'2.5rem',margin:'0 0 4px'}}>{bookings.length}</p>
            <p style={{color:'#888888',fontSize:'0.875rem',margin:0}}>σταθερές ώρες / εβδομάδα</p>
          </div>
        </div>

        <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'20px',marginBottom:'24px'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'16px'}}>
            <h2 style={{color:'#F5F5F5',fontWeight:'600',margin:0,display:'flex',alignItems:'center',gap:'8px'}}>
              <Clock size={18} color="#D4A843" />Οι Ώρες μου
            </h2>
            {membership && (
              <Link href="/booking"   style={{background:'#D4A843',color:'#0A0A0A',fontWeight:'600',padding:'8px 16px',borderRadius:'8px',textDecoration:'none',fontSize:'0.875rem',display:'flex',alignItems:'center',gap:'4px'}}>
                <Plus size={14} />Επεξεργασία
              </Link>
            )}
          </div>

          {bookings.length === 0 ? (
            <div style={{textAlign:'center',padding:'32px'}}>
              <p style={{color:'#888888',marginBottom:'16px'}}>Δεν έχεις κλείσει ώρες ακόμα.</p>
              {membership && (
                <Link href="/booking"   style={{color:'#D4A843',fontWeight:'600',textDecoration:'none'}}>Κλείσε τις ώρες σου →</Link>
              )}
            </div>
          ) : (
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))',gap:'8px'}}>
              {bookings.sort((a,b) => a.slot?.day_of_week - b.slot?.day_of_week).map((booking) => (
                <div key={booking.id} style={{background:'#141414',borderRadius:'10px',padding:'12px 16px',border:'1px solid #2A2A2A'}}>
                  <p style={{color:'#D4A843',fontWeight:'600',fontSize:'0.875rem',margin:'0 0 4px'}}>{DAY_NAMES[booking.slot?.day_of_week]}</p>
                  <p style={{color:'#F5F5F5',fontWeight:'700',fontSize:'1.25rem',margin:0}}>{booking.slot?.time_start?.substring(0,5)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{background:'rgba(212,168,67,0.05)',border:'1px solid rgba(212,168,67,0.2)',borderRadius:'12px',padding:'16px',marginBottom:'16px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
          <div>
            <p style={{color:'#D4A843',fontSize:'0.875rem',fontWeight:'600',margin:'0 0 4px'}}>Η Καρτέλα μου</p>
            <p style={{color:'#888888',fontSize:'0.75rem',margin:0}}>Προπόνηση, διατροφή και οι μετρήσεις σου.</p>
          </div>
          <button onClick={() => openApp('https://lumos-tracker.netlify.app')} style={{background:'#D4A843',color:'#0A0A0A',fontWeight:'600',padding:'8px 16px',borderRadius:'8px',border:'none',cursor:'pointer',fontSize:'0.875rem',whiteSpace:'nowrap'}}>Άνοιγμα →</button>
        </div>

                <div style={{background:'rgba(212,168,67,0.05)',border:'1px solid rgba(212,168,67,0.2)',borderRadius:'12px',padding:'16px'}}>
          <p style={{color:'#D4A843',fontSize:'0.75rem',fontWeight:'600',marginBottom:'4px'}}>Πολιτική Ακύρωσης</p>
          <p style={{color:'#888888',fontSize:'0.75rem',lineHeight:'1.5',margin:0}}>Τα μαθήματα δεν αναπληρώνονται εάν ακυρωθούν τελευταία στιγμή, εκτός λόγων υγείας.</p>
        </div>
      </div>
    </div>
  )
}
export const dynamic = 'force-dynamic'
