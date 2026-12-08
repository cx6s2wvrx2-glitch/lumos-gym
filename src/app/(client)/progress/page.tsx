'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, Loader2, TrendingUp, Dumbbell, Calendar, Award } from 'lucide-react'
import Link from 'next/link'

export default function ProgressPage() {
  const router = useRouter()
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [membership, setMembership] = useState<any>(null)
  const [workoutLogs, setWorkoutLogs] = useState<any[]>([])
  const [bookings, setBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    const { data } = await supabase.auth.getUser()
    if (!data?.user) { router.push('/login'); return }

    const { data: profileData } = await supabase.from('profiles').select('*').eq('id', data.user.id).single()
    setProfile(profileData)

    const { data: mm } = await supabase
      .from('member_memberships')
      .select('*, membership:memberships(*)')
      .eq('member_id', data.user.id)
      .eq('status', 'active')
      .single()
    setMembership(mm)

    const { data: logs } = await supabase
      .from('workout_logs')
      .select('*')
      .eq('member_id', data.user.id)
      .order('session_date', { ascending: false })
    setWorkoutLogs(logs || [])

    const { data: bk } = await supabase
      .from('bookings')
      .select('*, slot:weekly_slots(*)')
      .eq('member_id', data.user.id)
      .eq('status', 'active')
    setBookings(bk || [])

    setLoading(false)
  }

  if (loading) return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',display:'flex',alignItems:'center',justifyContent:'center'}}>
      <Loader2 size={40} color="#4FD1C5" className="animate-spin" />
    </div>
  )

  const totalVolume = workoutLogs.reduce((acc, log) => acc + (log.sets * log.reps * log.weight_kg || 0), 0)
  const uniqueExercises = [...new Set(workoutLogs.map(l => l.exercise_name))]
  const totalSessions = [...new Set(workoutLogs.map(l => l.session_date))].length

  const exerciseStats = uniqueExercises.map(ex => {
    const logs = workoutLogs.filter(l => l.exercise_name === ex)
    const maxWeight = Math.max(...logs.map(l => l.weight_kg || 0))
    const firstWeight = logs[logs.length - 1]?.weight_kg || 0
    const improvement = firstWeight > 0 ? ((maxWeight - firstWeight) / firstWeight * 100).toFixed(0) : 0
    return { name: ex, maxWeight, totalSets: logs.reduce((a, l) => a + (l.sets || 0), 0), improvement }
  })

  const DAY_NAMES: Record<number, string> = { 1:'Δευτέρα', 2:'Τρίτη', 3:'Τετάρτη', 4:'Πέμπτη', 5:'Παρασκευή', 6:'Σάββατο' }

  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',padding:'24px'}}>
      <div style={{maxWidth:'900px',margin:'0 auto'}}>
        <Link href="/dashboard" style={{color:'#888888',display:'inline-flex',alignItems:'center',gap:'4px',textDecoration:'none',marginBottom:'24px'}}>
          <ArrowLeft size={16} />Πίσω
        </Link>

        <h1 style={{fontSize:'2rem',fontWeight:'bold',color:'#F5F5F5',marginBottom:'8px'}}>Η Καρτέλα μου</h1>
        <p style={{color:'#888888',marginBottom:'32px'}}>Η πρόοδός σου και τα στοιχεία συνδρομής σου</p>

        {/* Membership Info */}
        <div style={{background:'linear-gradient(135deg,#1C1C1C,#222)',border:'1px solid #4FD1C5',borderRadius:'20px',padding:'24px',marginBottom:'24px',position:'relative',overflow:'hidden'}}>
          <div style={{position:'absolute',top:0,left:0,right:0,height:'3px',background:'linear-gradient(90deg,#4FD1C5,#8FF0E4)'}} />
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:'16px'}}>
            <div>
              <p style={{color:'#888888',fontSize:'0.875rem',marginBottom:'4px'}}>Ενεργή Συνδρομή</p>
              <h2 style={{color:'#4FD1C5',fontWeight:'800',fontSize:'1.75rem',margin:'0 0 8px'}}>{membership?.membership?.name || 'Χωρίς συνδρομή'}</h2>
              <p style={{color:'#22C55E',fontSize:'0.875rem',margin:0}}>● Ενεργή</p>
            </div>
            <div style={{textAlign:'right'}}>
              <div style={{marginBottom:'8px'}}>
                <p style={{color:'#888888',fontSize:'0.75rem',margin:'0 0 2px'}}>Έναρξη</p>
                <p style={{color:'#F5F5F5',fontWeight:'600',margin:0}}>{membership?.started_at ? new Date(membership.started_at).toLocaleDateString('el-GR') : '—'}</p>
              </div>
              <div>
                <p style={{color:'#888888',fontSize:'0.75rem',margin:'0 0 2px'}}>Επόμενη χρέωση</p>
                <p style={{color:'#F5F5F5',fontWeight:'600',margin:0}}>{membership?.next_billing_date ? new Date(membership.next_billing_date).toLocaleDateString('el-GR') : '—'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:'16px',marginBottom:'24px'}}>
          {[
            { icon:<Dumbbell size={20} color="#4FD1C5" />, label:'Συνεδρίες', value: totalSessions },
            { icon:<TrendingUp size={20} color="#22C55E" />, label:'Συνολικός Όγκος', value: `${totalVolume.toFixed(0)} kg` },
            { icon:<Award size={20} color="#F59E0B" />, label:'Ασκήσεις', value: uniqueExercises.length },
            { icon:<Calendar size={20} color="#818CF8" />, label:'Εβδ. Προπονήσεις', value: membership?.membership?.sessions_per_week || 0 },
          ].map(stat => (
            <div key={stat.label} style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'20px'}}>
              <div style={{marginBottom:'12px'}}>{stat.icon}</div>
              <p style={{color:'#F5F5F5',fontWeight:'800',fontSize:'1.75rem',margin:'0 0 4px'}}>{stat.value}</p>
              <p style={{color:'#888888',fontSize:'0.875rem',margin:0}}>{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Weekly Schedule */}
        <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'24px',marginBottom:'24px'}}>
          <h3 style={{color:'#F5F5F5',fontWeight:'600',marginBottom:'16px',display:'flex',alignItems:'center',gap:'8px'}}>
            <Calendar size={18} color="#4FD1C5" />Σταθερές Ώρες
          </h3>
          {bookings.length === 0 ? (
            <p style={{color:'#888888'}}>Δεν έχεις κλείσει ώρες ακόμα.</p>
          ) : (
            <div style={{display:'flex',flexWrap:'wrap',gap:'8px'}}>
              {bookings.sort((a,b) => a.slot?.day_of_week - b.slot?.day_of_week).map(b => (
                <div key={b.id} style={{background:'rgba(212,168,67,0.1)',border:'1px solid rgba(212,168,67,0.3)',borderRadius:'10px',padding:'8px 16px'}}>
                  <p style={{color:'#4FD1C5',fontWeight:'600',fontSize:'0.875rem',margin:'0 0 2px'}}>{DAY_NAMES[b.slot?.day_of_week]}</p>
                  <p style={{color:'#F5F5F5',fontWeight:'700',margin:0}}>{b.slot?.time_start?.substring(0,5)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Exercise Progress */}
        {exerciseStats.length > 0 && (
          <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'24px',marginBottom:'24px'}}>
            <h3 style={{color:'#F5F5F5',fontWeight:'600',marginBottom:'16px',display:'flex',alignItems:'center',gap:'8px'}}>
              <TrendingUp size={18} color="#4FD1C5" />Πρόοδος Ασκήσεων
            </h3>
            <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
              {exerciseStats.map(ex => (
                <div key={ex.name} style={{background:'#141414',borderRadius:'12px',padding:'16px',display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:'8px'}}>
                  <div>
                    <p style={{color:'#F5F5F5',fontWeight:'600',margin:'0 0 4px'}}>{ex.name}</p>
                    <p style={{color:'#888888',fontSize:'0.875rem',margin:0}}>Σύνολο: {ex.totalSets} sets</p>
                  </div>
                  <div style={{textAlign:'right',display:'flex',gap:'16px',alignItems:'center'}}>
                    <div>
                      <p style={{color:'#888888',fontSize:'0.75rem',margin:'0 0 2px'}}>Max Βάρος</p>
                      <p style={{color:'#F5F5F5',fontWeight:'700',margin:0}}>{ex.maxWeight} kg</p>
                    </div>
                    {Number(ex.improvement) > 0 && (
                      <div style={{background:'rgba(34,197,94,0.1)',border:'1px solid rgba(34,197,94,0.2)',borderRadius:'8px',padding:'4px 12px'}}>
                        <p style={{color:'#22C55E',fontWeight:'700',margin:0}}>+{ex.improvement}%</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Sessions */}
        {workoutLogs.length > 0 && (
          <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'24px'}}>
            <h3 style={{color:'#F5F5F5',fontWeight:'600',marginBottom:'16px',display:'flex',alignItems:'center',gap:'8px'}}>
              <Dumbbell size={18} color="#4FD1C5" />Πρόσφατες Προπονήσεις
            </h3>
            {Object.entries(
              workoutLogs.reduce((acc: any, log) => {
                if (!acc[log.session_date]) acc[log.session_date] = []
                acc[log.session_date].push(log)
                return acc
              }, {})
            ).slice(0,5).map(([date, logs]: [string, any]) => (
              <div key={date} style={{marginBottom:'16px',borderBottom:'1px solid #2A2A2A',paddingBottom:'16px'}}>
                <p style={{color:'#4FD1C5',fontWeight:'600',marginBottom:'8px'}}>{new Date(date).toLocaleDateString('el-GR',{weekday:'long',day:'numeric',month:'long'})}</p>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:'8px'}}>
                  {logs.map((log: any) => (
                    <div key={log.id} style={{background:'#141414',borderRadius:'10px',padding:'12px'}}>
                      <p style={{color:'#F5F5F5',fontWeight:'600',fontSize:'0.875rem',margin:'0 0 4px'}}>{log.exercise_name}</p>
                      <p style={{color:'#888888',fontSize:'0.75rem',margin:0}}>{log.sets} sets × {log.reps} reps @ {log.weight_kg}kg</p>
                      {log.notes && <p style={{color:'#888888',fontSize:'0.75rem',margin:'4px 0 0',fontStyle:'italic'}}>{log.notes}</p>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {workoutLogs.length === 0 && (
          <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'48px',textAlign:'center'}}>
            <Dumbbell size={48} color="#2A2A2A" style={{margin:'0 auto 16px'}} />
            <p style={{color:'#888888',marginBottom:'8px'}}>Δεν υπάρχουν καταγεγραμμένες προπονήσεις ακόμα.</p>
            <p style={{color:'#888888',fontSize:'0.875rem'}}>Ο trainer σου θα καταγράφει τις ασκήσεις σου μετά από κάθε προπόνηση.</p>
          </div>
        )}
      </div>
    </div>
  )
}
