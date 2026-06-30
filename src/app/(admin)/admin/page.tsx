'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Users, Calendar, CreditCard, LogOut, Loader2 } from 'lucide-react'

const DAY_NAMES = { 1:'Δευτέρα', 2:'Τρίτη', 3:'Τετάρτη', 4:'Πέμπτη', 5:'Παρασκευή' }

export default function AdminPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ totalMembers:0, activeMembers:0, totalBookings:0 })
  const [members, setMembers] = useState([])
  const [slots, setSlots] = useState([])
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { router.push('/login'); return }

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).single()
    if (profile?.role !== 'admin') { router.push('/dashboard'); return }

    const { data: profilesData } = await supabase.from('profiles').select('*, member_memberships(*, membership:memberships(*)), bookings(*, slot:weekly_slots(*))').eq('role', 'client')
    setMembers(profilesData || [])

    const { data: slotsData } = await supabase.from('slot_availability').select('*').order('day_of_week').order('time_start')
    setSlots(slotsData || [])

    const activeM = profilesData?.filter(m => m.member_memberships?.some(mm => mm.status === 'active')).length || 0
    const totalB = profilesData?.reduce((acc, m) => acc + (m.bookings?.filter(b => b.status === 'active').length || 0), 0) || 0

    setStats({ totalMembers: profilesData?.length || 0, activeMembers: activeM, totalBookings: totalB })
    setLoading(false)
  }

  const handleLogout = async () => { await supabase.auth.signOut(); router.push('/') }

  if (loading) return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <Loader2 size={40} color="#D4A843" className="animate-spin" />
    </div>
  )

  const slotsByDay = slots.reduce((acc, slot) => {
    if (!acc[slot.day_of_week]) acc[slot.day_of_week] = []
    acc[slot.day_of_week].push(slot)
    return acc
  }, {})

  // Map each weekly slot -> unique member names with an ACTIVE booking on it
  const namesBySlot = {}
  members.forEach((m) => {
    (m.bookings || []).forEach((b) => {
      if (b.status !== 'active') return
      if (!b.slot_id) return
      if (!namesBySlot[b.slot_id]) namesBySlot[b.slot_id] = new Set()
      namesBySlot[b.slot_id].add(m.full_name || m.email || '—')
    })
  })

  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A'}}>
      <nav style={{borderBottom:'1px solid #2A2A2A',padding:'16px 24px',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <span style={{color:'#D4A843',fontWeight:'bold',fontSize:'1.25rem',letterSpacing:'0.1em'}}>LUMOS GYM <span style={{color:'#888888',fontSize:'0.75rem'}}>ADMIN</span></span>
        <button onClick={handleLogout} style={{background:'transparent',border:'none',cursor:'pointer',color:'#888888',display:'flex',alignItems:'center',gap:'4px'}}>
          <LogOut size={16} /><span style={{fontSize:'0.875rem'}}>Έξοδος</span>
        </button>
      </nav>

      <div style={{maxWidth:'1200px',margin:'0 auto',padding:'32px 24px'}}>
        <div style={{display:'flex',gap:'8px',marginBottom:'32px',borderBottom:'1px solid #2A2A2A',paddingBottom:'0'}}>
          {['overview','members','schedule'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{padding:'10px 20px',background:'transparent',border:'none',cursor:'pointer',color:activeTab===tab?'#D4A843':'#888888',fontWeight:activeTab===tab?'600':'400',borderBottom:activeTab===tab?'2px solid #D4A843':'2px solid transparent',fontSize:'0.875rem',textTransform:'capitalize'}}>
              {tab === 'overview' ? 'Επισκόπηση' : tab === 'members' ? 'Μέλη' : 'Πρόγραμμα'}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'16px',marginBottom:'32px'}}>
              {[
                { label:'Συνολικά Μέλη', value:stats.totalMembers, icon:<Users size={20} color="#D4A843" /> },
                { label:'Ενεργές Συνδρομές', value:stats.activeMembers, icon:<CreditCard size={20} color="#D4A843" /> },
                { label:'Συνολικές Κρατήσεις', value:stats.totalBookings, icon:<Calendar size={20} color="#D4A843" /> },
              ].map(stat => (
                <div key={stat.label} style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'20px'}}>
                  <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'12px'}}>{stat.icon}<span style={{color:'#888888',fontSize:'0.875rem'}}>{stat.label}</span></div>
                  <p style={{color:'#F5F5F5',fontWeight:'700',fontSize:'2.5rem',margin:0}}>{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'members' && (
          <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
            {members.map(member => {
              const activeMM = member.member_memberships?.find(mm => mm.status === 'active')
              const activeBookings = member.bookings?.filter(b => b.status === 'active') || []
              return (
                <div key={member.id} style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'20px'}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'12px'}}>
                    <div>
                      <p style={{color:'#F5F5F5',fontWeight:'600',fontSize:'1rem',margin:'0 0 4px'}}>{member.full_name}</p>
                      <p style={{color:'#888888',fontSize:'0.875rem',margin:'0 0 2px'}}>{member.email}</p>
                      <p style={{color:'#888888',fontSize:'0.875rem',margin:0}}>{member.phone}</p>
                    </div>
                    <div style={{textAlign:'right'}}>
                      {activeMM ? (
                        <span style={{background:'rgba(34,197,94,0.1)',color:'#22C55E',border:'1px solid rgba(34,197,94,0.2)',padding:'4px 12px',borderRadius:'999px',fontSize:'0.75rem',fontWeight:'600'}}>
                          {activeMM.membership?.name}
                        </span>
                      ) : (
                        <span style={{background:'rgba(239,68,68,0.1)',color:'#EF4444',border:'1px solid rgba(239,68,68,0.2)',padding:'4px 12px',borderRadius:'999px',fontSize:'0.75rem',fontWeight:'600'}}>
                          Χωρίς συνδρομή
                        </span>
                      )}
                    </div>
                  </div>
                  {activeBookings.length > 0 && (
                    <div style={{display:'flex',gap:'8px',flexWrap:'wrap'}}>
                      {activeBookings.sort((a,b) => a.slot?.day_of_week - b.slot?.day_of_week).map(b => (
                        <span key={b.id} style={{background:'rgba(212,168,67,0.1)',color:'#D4A843',border:'1px solid rgba(212,168,67,0.2)',padding:'4px 10px',borderRadius:'8px',fontSize:'0.75rem'}}>
                          {DAY_NAMES[b.slot?.day_of_week]} {b.slot?.time_start?.substring(0,5)}
                        </span>
                      ))}
                    </div>
                  )}
                  {member.health_notes && (
                    <p style={{color:'#888888',fontSize:'0.75rem',marginTop:'8px',background:'#141414',padding:'8px',borderRadius:'8px'}}>
                      📋 {member.health_notes}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {activeTab === 'schedule' && (
          <div style={{display:'flex',flexDirection:'column',gap:'24px'}}>
            {[1,2,3,4,5].map(day => (
              <div key={day}>
                <h3 style={{color:'#D4A843',fontSize:'1rem',fontWeight:'600',marginBottom:'12px',textTransform:'uppercase',letterSpacing:'0.05em'}}>{DAY_NAMES[day]}</h3>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:'8px'}}>
                  {(slotsByDay[day] || []).map(slot => {
                    const people = [...(namesBySlot[slot.id] || [])]
                    const count = people.length
                    const cap = slot.capacity
                    const status = count >= cap ? 'full' : count >= cap - 1 ? 'nearly_full' : 'available'
                    const color = status==='full' ? '#EF4444' : status==='nearly_full' ? '#F59E0B' : '#22C55E'
                    return (
                      <div key={slot.id} style={{background:'#1C1C1C',border:`1px solid ${status==='full'?'#EF4444':status==='nearly_full'?'#F59E0B':'#2A2A2A'}`,borderRadius:'12px',padding:'16px'}}>
                        <p style={{color:'#F5F5F5',fontWeight:'700',fontSize:'1.25rem',margin:'0 0 8px'}}>{slot.time_start?.substring(0,5)}</p>
                        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom: count>0 ? '10px' : '0'}}>
                          <span style={{color,fontSize:'0.75rem',fontWeight:'600'}}>{count}/{cap} άτομα</span>
                          <span style={{color:'#888888',fontSize:'0.75rem'}}>
                            {status==='full'?'Πλήρες':status==='nearly_full'?'Σχεδόν πλήρες':'Διαθέσιμο'}
                          </span>
                        </div>
                        {count > 0 && (
                          <div style={{display:'flex',flexDirection:'column',gap:'4px'}}>
                            {people.map(name => (
                              <span key={name} style={{color:'#F5F5F5',fontSize:'0.8rem',background:'#141414',borderRadius:'6px',padding:'4px 8px'}}>{name}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
export const dynamic = 'force-dynamic'
