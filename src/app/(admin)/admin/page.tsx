'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Users, Calendar, CreditCard, LogOut, Loader2, Banknote, ChevronLeft, ChevronRight } from 'lucide-react'

const DAY_NAMES = { 1:'Δευτέρα', 2:'Τρίτη', 3:'Τετάρτη', 4:'Πέμπτη', 5:'Παρασκευή', 6:'Σάββατο' }

export default function AdminPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ totalMembers:0, activeMembers:0, totalBookings:0 })
  const [members, setMembers] = useState([])
  const [slots, setSlots] = useState([])
  const [memberships, setMemberships] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [weekOffset, setWeekOffset] = useState(0)
  const [cashClient, setCashClient] = useState('')
  const [cashPackage, setCashPackage] = useState('')
  const [cashMsg, setCashMsg] = useState('')
  const [cashBusy, setCashBusy] = useState(false)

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

    const { data: mps } = await supabase.from('memberships').select('*').gt('price_cents', 0).order('price_cents')
    setMemberships(mps || [])

    const activeM = profilesData?.filter(m => m.member_memberships?.some(mm => mm.status === 'active')).length || 0
    const totalB = profilesData?.reduce((acc, m) => acc + (m.bookings?.filter(b => b.status === 'active').length || 0), 0) || 0

    setStats({ totalMembers: profilesData?.length || 0, activeMembers: activeM, totalBookings: totalB })
    setLoading(false)
  }

  const handleLogout = async () => { await supabase.auth.signOut(); router.push('/') }

  const handleDeleteMember = async (id: string, name: string) => {
    if (!confirm('Σίγουρα θέλεις να διαγράψεις τον/την ' + (name || 'πελάτη') + ';\n\nΘα σβηστούν ΟΡΙΣΤΙΚΑ όλα τα δεδομένα του (κρατήσεις, συνδρομές, μετρήσεις). Δεν αναιρείται.')) return
    const { error } = await supabase.from('profiles').delete().eq('id', id)
    if (error) { alert('Σφάλμα διαγραφής: ' + error.message); return }
    setMembers(prev => prev.filter((m: any) => m.id !== id))
  }

  const activateCash = async () => {
    setCashMsg('')
    if (!cashClient || !cashPackage) { setCashMsg('Διάλεξε πελάτη και πακέτο.'); return }
    setCashBusy(true)
    const now = new Date()
    const next = new Date(now); next.setMonth(next.getMonth() + 1)
    try {
      const { data: existing } = await supabase.from('member_memberships').select('id').eq('member_id', cashClient).eq('status', 'active').limit(1)
      if (existing && existing.length > 0) {
        await supabase.from('member_memberships').update({ membership_id: cashPackage, status: 'active', started_at: now.toISOString(), next_billing_date: null, stripe_subscription_id: null, updated_at: now.toISOString() }).eq('id', existing[0].id)
      } else {
        await supabase.from('member_memberships').insert({ member_id: cashClient, membership_id: cashPackage, status: 'active', started_at: now.toISOString(), next_billing_date: null, created_at: now.toISOString(), updated_at: now.toISOString() })
      }
      setCashMsg('Ενεργοποιήθηκε. Ο πελάτης έχει τώρα πρόσβαση και μπορεί να κλείνει ώρες.')
      setCashClient(''); setCashPackage('')
      await loadData()
    } catch (e) {
      setCashMsg('Κάτι πήγε στραβά. Δοκίμασε ξανά.')
    }
    setCashBusy(false)
  }

  if (loading) return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <Loader2 size={40} color="#D4A843" className="animate-spin" />
    </div>
  )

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

  const times = [...new Set(slots.map(s => s.time_start))].sort()
  const dayCols = [1,2,3,4,5,6]
  const slotAt = (d, t) => slots.find(s => s.day_of_week === d && s.time_start === t)

  // week label for the schedule pager
  const weekStart = (() => {
    const now = new Date()
    const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay()+6)%7) + weekOffset*7)
    return monday
  })()
  const weekEnd = (() => { const e = new Date(weekStart); e.setDate(weekStart.getDate()+5); return e })()
  const fmt = (d) => `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`
  const weekLabel = `Εβδομάδα ${weekOffset===0?'τρέχουσα':weekOffset>0?'+'+weekOffset:weekOffset} · ${fmt(weekStart)}–${fmt(weekEnd)}`

  const thStyle = { padding:'10px 8px', background:'#141414', color:'#D4A843', fontSize:'0.8rem', fontWeight:'700', border:'1px solid #2A2A2A', textTransform:'uppercase', letterSpacing:'0.03em' }
  const timeCellStyle = { padding:'10px 8px', background:'#141414', color:'#F5F5F5', fontSize:'0.95rem', fontWeight:'700', border:'1px solid #2A2A2A', textAlign:'center', whiteSpace:'nowrap' }
  const gridCellStyle = { padding:'6px', border:'1px solid #2A2A2A', verticalAlign:'top', minWidth:'120px' }
  const nameChipStyle = { background:'rgba(212,168,67,0.12)', color:'#F5F5F5', fontSize:'0.78rem', borderRadius:'6px', padding:'4px 8px', marginBottom:'4px', lineHeight:'1.2' }

  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A'}}>
      <nav style={{borderBottom:'1px solid #2A2A2A',padding:'16px 24px',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <span style={{color:'#D4A843',fontWeight:'bold',fontSize:'1.25rem',letterSpacing:'0.1em'}}>LUMOS GYM <span style={{color:'#888888',fontSize:'0.75rem'}}>ADMIN</span></span>
        <button onClick={handleLogout} style={{background:'transparent',border:'none',cursor:'pointer',color:'#888888',display:'flex',alignItems:'center',gap:'4px'}}>
          <LogOut size={16} /><span style={{fontSize:'0.875rem'}}>Έξοδος</span>
        </button>
      </nav>

      <div style={{maxWidth:'1200px',margin:'0 auto',padding:'32px 24px'}}>
        <div style={{display:'flex',gap:'8px',marginBottom:'32px',borderBottom:'1px solid #2A2A2A',paddingBottom:'0',flexWrap:'wrap'}}>
          {['overview','members','schedule','cash'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{padding:'10px 20px',background:'transparent',border:'none',cursor:'pointer',color:activeTab===tab?'#D4A843':'#888888',fontWeight:activeTab===tab?'600':'400',borderBottom:activeTab===tab?'2px solid #D4A843':'2px solid transparent',fontSize:'0.875rem'}}>
              {tab === 'overview' ? 'Επισκόπηση' : tab === 'members' ? 'Μέλη' : tab === 'schedule' ? 'Πρόγραμμα' : 'Μετρητά'}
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
          <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
            {members.map(member => {
              const activeMM = member.member_memberships?.find(mm => mm.status === 'active')
              const activeBookings = member.bookings?.filter(b => b.status === 'active') || []
              return (
                <div key={member.id} style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'10px',padding:'10px 14px',display:'flex',alignItems:'center',justifyContent:'space-between',gap:'12px',flexWrap:'wrap'}}>
                  <div style={{display:'flex',alignItems:'center',gap:'12px',flexWrap:'wrap',flex:'1',minWidth:'240px'}}>
                    <span style={{color:'#F5F5F5',fontWeight:'600',fontSize:'0.95rem'}}>{member.full_name}</span>
                    <span style={{color:'#666',fontSize:'0.8rem'}}>{member.email}</span>
                    <span style={{color:'#666',fontSize:'0.8rem'}}>{member.phone}</span>
                    {activeBookings.length > 0 && (
                      <span style={{display:'flex',gap:'4px',flexWrap:'wrap'}}>
                        {activeBookings.sort((a,b) => a.slot?.day_of_week - b.slot?.day_of_week).map(b => (
                          <span key={b.id} style={{background:'rgba(212,168,67,0.1)',color:'#D4A843',border:'1px solid rgba(212,168,67,0.2)',padding:'2px 8px',borderRadius:'6px',fontSize:'0.72rem'}}>
                            {DAY_NAMES[b.slot?.day_of_week]} {b.slot?.time_start?.substring(0,5)}
                          </span>
                        ))}
                      </span>
                    )}
                  </div>
                  <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
                    {activeMM ? (
                      <span style={{background:'rgba(34,197,94,0.1)',color:'#22C55E',border:'1px solid rgba(34,197,94,0.2)',padding:'3px 10px',borderRadius:'999px',fontSize:'0.72rem',fontWeight:'600',whiteSpace:'nowrap'}}>{activeMM.membership?.name}</span>
                    ) : (
                      <span style={{background:'rgba(239,68,68,0.1)',color:'#EF4444',border:'1px solid rgba(239,68,68,0.2)',padding:'3px 10px',borderRadius:'999px',fontSize:'0.72rem',fontWeight:'600',whiteSpace:'nowrap'}}>Χωρίς συνδρομή</span>
                    )}
                    <button onClick={() => handleDeleteMember(member.id, member.full_name)} style={{background:'transparent',border:'1px solid rgba(239,68,68,0.35)',color:'#EF4444',padding:'3px 10px',borderRadius:'8px',fontSize:'0.72rem',cursor:'pointer',fontWeight:'600',whiteSpace:'nowrap'}}>Διαγραφή</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {activeTab === 'schedule' && (
          <div>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'16px',gap:'12px',flexWrap:'wrap'}}>
              <span style={{color:'#F5F5F5',fontWeight:'700',fontSize:'1rem'}}>{weekLabel}</span>
              <div style={{display:'flex',gap:'8px',alignItems:'center'}}>
                <button onClick={() => setWeekOffset(w => w-1)} style={{background:'#1C1C1C',border:'1px solid #2A2A2A',color:'#D4A843',borderRadius:'8px',padding:'6px 10px',cursor:'pointer',display:'flex',alignItems:'center',gap:'4px',fontSize:'0.8rem'}}><ChevronLeft size={16}/>Προηγ.</button>
                <button onClick={() => setWeekOffset(0)} style={{background:weekOffset===0?'#D4A843':'#1C1C1C',border:'1px solid #2A2A2A',color:weekOffset===0?'#0A0A0A':'#888',borderRadius:'8px',padding:'6px 12px',cursor:'pointer',fontSize:'0.8rem',fontWeight:'600'}}>Τρέχουσα</button>
                <button onClick={() => setWeekOffset(w => w+1)} style={{background:'#1C1C1C',border:'1px solid #2A2A2A',color:'#D4A843',borderRadius:'8px',padding:'6px 10px',cursor:'pointer',display:'flex',alignItems:'center',gap:'4px',fontSize:'0.8rem'}}>Επόμ.<ChevronRight size={16}/></button>
              </div>
            </div>
            <div style={{overflowX:'auto'}}>
              <table style={{width:'100%',borderCollapse:'collapse',minWidth:'900px'}}>
                <thead>
                  <tr>
                    <th style={thStyle}>ΩΡΑ</th>
                    {dayCols.map(d => <th key={d} style={thStyle}>{DAY_NAMES[d]}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {times.map(t => (
                    <tr key={t}>
                      <td style={timeCellStyle}>{t?.substring(0,5)}</td>
                      {dayCols.map(d => {
                        const slot = slotAt(d, t)
                        const people = slot ? [...(namesBySlot[slot.id] || [])] : []
                        return (
                          <td key={d} style={gridCellStyle}>
                            {people.length > 0
                              ? people.map(n => <div key={n} style={nameChipStyle}>{n}</div>)
                              : <span style={{color:'#333',fontSize:'0.8rem'}}>—</span>}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{color:'#888888',fontSize:'0.75rem',marginTop:'12px'}}>Κάθε κελί δείχνει ποιοι έχουν κλείσει τη συγκεκριμένη ώρα. Χρησιμοποίησε τα βελάκια για να δεις κάθε εβδομάδα του μήνα.</p>
          </div>
        )}

        {activeTab === 'cash' && (
          <div style={{maxWidth:'520px'}}>
            <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'24px'}}>
              <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'8px'}}>
                <Banknote size={20} color="#D4A843" />
                <h2 style={{color:'#F5F5F5',fontWeight:'600',margin:0,fontSize:'1.1rem'}}>Ενεργοποίηση με μετρητά</h2>
              </div>
              <p style={{color:'#888888',fontSize:'0.8rem',margin:'0 0 20px'}}>Ανοίγει ενεργή συνδρομή χωρίς κάρτα. Ο πελάτης πρέπει να έχει ήδη λογαριασμό (register).</p>

              <label style={{color:'#888888',fontSize:'0.8rem',display:'block',marginBottom:'6px'}}>Πελάτης</label>
              <select value={cashClient} onChange={e => setCashClient(e.target.value)} style={{width:'100%',background:'#141414',border:'1px solid #2A2A2A',borderRadius:'10px',padding:'12px',color:'#F5F5F5',fontSize:'0.9rem',marginBottom:'16px'}}>
                <option value="">— Διάλεξε πελάτη —</option>
                {members.slice().sort((a,b) => (a.full_name||'').localeCompare(b.full_name||'')).map(m => (
                  <option key={m.id} value={m.id}>{m.full_name || m.email}</option>
                ))}
              </select>

              <label style={{color:'#888888',fontSize:'0.8rem',display:'block',marginBottom:'6px'}}>Πακέτο</label>
              <select value={cashPackage} onChange={e => setCashPackage(e.target.value)} style={{width:'100%',background:'#141414',border:'1px solid #2A2A2A',borderRadius:'10px',padding:'12px',color:'#F5F5F5',fontSize:'0.9rem',marginBottom:'20px'}}>
                <option value="">— Διάλεξε πακέτο —</option>
                {memberships.map(mp => (
                  <option key={mp.id} value={mp.id}>{mp.name} ({(mp.price_cents/100).toFixed(0)}€)</option>
                ))}
              </select>

              <button onClick={activateCash} disabled={cashBusy} style={{width:'100%',background:'#D4A843',color:'#0A0A0A',fontWeight:'700',padding:'14px',borderRadius:'10px',border:'none',cursor:cashBusy?'default':'pointer',fontSize:'0.95rem',opacity:cashBusy?0.6:1}}>
                {cashBusy ? 'Ενεργοποίηση...' : 'Ενεργοποίηση (μετρητά)'}
              </button>

              {cashMsg && <p style={{color:cashMsg.startsWith('Ενεργοποιήθηκε')?'#22C55E':'#F59E0B',fontSize:'0.85rem',marginTop:'14px',marginBottom:0}}>{cashMsg}</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
export const dynamic = 'force-dynamic'
