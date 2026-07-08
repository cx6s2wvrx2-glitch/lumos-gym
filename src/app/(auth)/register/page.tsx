'use client'
import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ArrowRight, ArrowLeft, Check, Loader2, Star, AlertCircle } from 'lucide-react'

const STEPS = ['Στοιχεία', 'Προφίλ', 'Πακέτο', 'Επιβεβαίωση']
const PLANS = [
  { slug: 'lumos-2x', name: 'LUMOS 2x', price: '75', period: '/μήνα', features: ['2 sessions / εβδομάδα', 'Small group (max 3)', 'Personal coaching'], featured: false },
  { slug: 'lumos-3x', name: 'LUMOS 3x', price: '110', period: '/μήνα', features: ['3 sessions / εβδομάδα', 'Small group (max 3)', 'Personal coaching', 'Ταχύτερα αποτελέσματα'], featured: true },
  { slug: 'lumos-premium', name: 'LUMOS Premium', price: 'Custom', period: '', features: ['Εξατομικευμένο πρόγραμμα', 'Ευέλικτες ώρες', 'Προτεραιότητα κράτησης'], featured: false },
]
const GOALS = ['Απώλεια βάρους', 'Μυϊκή ανάπτυξη', 'Δύναμη & αντοχή', 'Βελτίωση φυσικής κατάστασης', 'Αποκατάσταση τραυματισμού', 'Γενική υγεία & ευεξία']

function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [cashDone, setCashDone] = useState(false)
  const [form, setForm] = useState({
    full_name: '', email: '', phone: '', password: '',
    training_goal: '', health_notes: '',
    selected_plan: searchParams.get('plan') || '',
  })

  const update = (field: string, value: string) => {
    setForm(p => ({ ...p, [field]: value }))
    setError('')
  }

  const validateStep = () => {
    if (step === 0) {
      if (!form.full_name.trim()) return 'Συμπλήρωσε το ονοματεπώνυμό σου.'
      if (!form.email.includes('@')) return 'Συμπλήρωσε έγκυρο email.'
      if (!form.phone.trim()) return 'Συμπλήρωσε τον αριθμό τηλεφώνου σου.'
      if (form.password.length < 8) return 'Ο κωδικός πρέπει να έχει τουλάχιστον 8 χαρακτήρες.'
    }
    if (step === 1 && !form.training_goal) return 'Επίλεξε στόχο προπόνησης.'
    if (step === 2 && !form.selected_plan) return 'Επίλεξε πακέτο συνδρομής.'
    return ''
  }

  const handleNext = () => {
    const err = validateStep()
    if (err) { setError(err); return }
    setStep(s => s + 1)
  }

  const handleSubmit = async (method: 'card' | 'cash') => {
    setLoading(true)
    setError('')
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.full_name, role: 'client' } },
    })
    if (authError || !authData.user) {
      setError(authError?.message.includes('already registered') ? 'Αυτό το email χρησιμοποιείται ήδη.' : 'Κάτι πήγε στραβά. Δοκίμασε ξανά.')
      setLoading(false)
      return
    }
    await supabase.from('profiles').update({
      phone: form.phone,
      training_goal: form.training_goal,
      health_notes: form.health_notes || null,
    }).eq('id', authData.user.id)
    if (form.selected_plan === 'lumos-premium') {
      router.push('/dashboard?premium=requested')
      return
    }
    if (method === 'cash') {
      setCashDone(true)
      setLoading(false)
      return
    }
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ membership_slug: form.selected_plan, member_id: authData.user.id }),
    })
    const data = await res.json()
    if (data.url) { window.location.href = data.url; return }
    setError('Κάτι πήγε στραβά με την πληρωμή. Δοκίμασε ξανά.')
    setLoading(false)
  }

  const selectedPlan = PLANS.find(p => p.slug === form.selected_plan)

  if (cashDone) {
    return (
      <div style={{minHeight:'100vh',background:'#0A0A0A',display:'flex',flexDirection:'column'}}>
        <div style={{padding:'24px'}}>
          <Link href="/" style={{color:'#D4A843',fontWeight:'bold',fontSize:'1.25rem',letterSpacing:'0.1em',textDecoration:'none'}}>LUMOS GYM</Link>
        </div>
        <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',padding:'32px 16px'}}>
          <div style={{width:'100%',maxWidth:'480px',textAlign:'center'}}>
            <div className="lumos-card">
              <div style={{width:'56px',height:'56px',borderRadius:'50%',background:'rgba(212,168,67,0.15)',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px'}}><Check size={28} color="#D4A843" /></div>
              <h2 style={{fontSize:'1.5rem',fontWeight:'bold',color:'#F5F5F5',margin:'0 0 8px'}}>Ο λογαριασμός σου δημιουργήθηκε!</h2>
              <p style={{color:'#888888',lineHeight:'1.6',margin:'0 0 20px'}}>Για να ενεργοποιηθεί η συνδρομή σου, πλήρωσε τον προπονητή σου στον χώρο. Μόλις γίνει αυτό, μπορείς να συνδεθείς και να κλείσεις τις ώρες σου.</p>
              <Link href="/login" className="btn-primary" style={{display:'inline-flex',padding:'12px 28px',textDecoration:'none'}}>Σύνδεση<ArrowRight size={16} /></Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',display:'flex',flexDirection:'column'}}>
      <div style={{padding:'24px'}}>
        <Link href="/" style={{color:'#D4A843',fontWeight:'bold',fontSize:'1.25rem',letterSpacing:'0.1em',textDecoration:'none'}}>LUMOS GYM</Link>
      </div>
      <div style={{flex:1,display:'flex',alignItems:'flex-start',justifyContent:'center',padding:'32px 16px'}}>
        <div style={{width:'100%',maxWidth:'520px'}}>

          <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'32px'}}>
            {STEPS.map((label, i) => (
              <div key={label} style={{display:'flex',alignItems:'center',gap:'8px'}}>
                <div style={{display:'flex',flexDirection:'column',alignItems:'center'}}>
                  <div style={{width:'32px',height:'32px',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'0.875rem',fontWeight:'500',background: i < step ? '#D4A843' : i === step ? 'transparent' : '#2A2A2A',border: i === step ? '2px solid #D4A843' : 'none',color: i < step ? '#0A0A0A' : i === step ? '#D4A843' : '#888888'}}>
                    {i < step ? <Check size={16} /> : i + 1}
                  </div>
                  <span style={{fontSize:'0.75rem',marginTop:'4px',color: i === step ? '#D4A843' : '#888888'}}>{label}</span>
                </div>
                {i < STEPS.length - 1 && <div style={{width:'48px',height:'2px',marginBottom:'16px',background: i < step ? '#D4A843' : '#2A2A2A'}} />}
              </div>
            ))}
          </div>

          <div className="lumos-card">
            {step === 0 && (
              <div>
                <div style={{textAlign:'center',marginBottom:'24px'}}>
                  <h2 style={{fontSize:'1.5rem',fontWeight:'bold',color:'#F5F5F5',margin:'0 0 4px'}}>Τα στοιχεία σου</h2>
                  <p style={{color:'#888888',margin:0}}>Δημιούργησε τον λογαριασμό σου</p>
                </div>
                <div style={{display:'flex',flexDirection:'column',gap:'16px'}}>
                  <div><label className="lumos-label">Ονοματεπώνυμο *</label><input type="text" value={form.full_name} onChange={e => update('full_name', e.target.value)} className="lumos-input" placeholder="Γιώργος Παπαδόπουλος" /></div>
                  <div><label className="lumos-label">Email *</label><input type="email" value={form.email} onChange={e => update('email', e.target.value)} className="lumos-input" placeholder="name@example.com" /></div>
                  <div><label className="lumos-label">Κινητό *</label><input type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} className="lumos-input" placeholder="69XXXXXXXX" /></div>
                  <div><label className="lumos-label">Κωδικός *</label><input type="password" value={form.password} onChange={e => update('password', e.target.value)} className="lumos-input" placeholder="Τουλάχιστον 8 χαρακτήρες" /></div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <div style={{textAlign:'center',marginBottom:'24px'}}>
                  <h2 style={{fontSize:'1.5rem',fontWeight:'bold',color:'#F5F5F5',margin:'0 0 4px'}}>Το προφίλ σου</h2>
                </div>
                <div style={{display:'flex',flexDirection:'column',gap:'16px'}}>
                  <div>
                    <label className="lumos-label">Στόχος προπόνησης *</label>
                    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px'}}>
                      {GOALS.map(goal => (
                        <button key={goal} type="button" onClick={() => update('training_goal', goal)} style={{padding:'10px 12px',borderRadius:'12px',fontSize:'0.875rem',textAlign:'left',border: form.training_goal === goal ? '1px solid #D4A843' : '1px solid #2A2A2A',background: form.training_goal === goal ? 'rgba(212,168,67,0.2)' : '#141414',color: form.training_goal === goal ? '#D4A843' : '#888888',cursor:'pointer'}}>
                          {goal}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="lumos-label">Τραυματισμοί / Σημειώσεις <span style={{fontWeight:'normal'}}>(προαιρετικό)</span></label>
                    <textarea value={form.health_notes} onChange={e => update('health_notes', e.target.value)} className="lumos-input" style={{minHeight:'100px',resize:'none'}} placeholder="π.χ. Πρόβλημα στη μέση..." />
                    <p style={{color:'#888888',fontSize:'0.75rem',marginTop:'4px',display:'flex',alignItems:'center',gap:'4px'}}><AlertCircle size={14} />Ορατό μόνο στον trainer.</p>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <div style={{textAlign:'center',marginBottom:'24px'}}>
                  <h2 style={{fontSize:'1.5rem',fontWeight:'bold',color:'#F5F5F5',margin:'0 0 4px'}}>Επίλεξε πακέτο</h2>
                  <p style={{color:'#888888',margin:0}}>Μηνιαία συνδρομή</p>
                </div>
                <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
                  {PLANS.map(plan => (
                    <button key={plan.slug} type="button" onClick={() => update('selected_plan', plan.slug)} style={{textAlign:'left',borderRadius:'16px',padding:'20px',border: form.selected_plan === plan.slug ? '1px solid #D4A843' : '1px solid #2A2A2A',background: form.selected_plan === plan.slug ? 'rgba(212,168,67,0.1)' : '#141414',cursor:'pointer',position:'relative'}}>
                      {plan.featured && <span style={{position:'absolute',top:'12px',right:'12px',background:'#D4A843',color:'#0A0A0A',fontSize:'0.7rem',fontWeight:'bold',padding:'2px 8px',borderRadius:'999px'}}>ΔΗΜΟΦΙΛΕΣ</span>}
                      <div style={{display:'flex',justifyContent:'space-between',marginBottom:'12px'}}>
                        <p style={{color:'#D4A843',fontSize:'0.875rem',fontWeight:'500',margin:0}}>{plan.name}</p>
                        <div><span style={{fontSize:'1.5rem',fontWeight:'bold',color:'#F5F5F5'}}>€{plan.price}</span><span style={{color:'#888888',fontSize:'0.875rem'}}>{plan.period}</span></div>
                      </div>
                      <div style={{display:'flex',flexWrap:'wrap',gap:'8px'}}>
                        {plan.features.map(f => <span key={f} style={{display:'flex',alignItems:'center',gap:'4px',fontSize:'0.75rem',color:'#888888'}}><Star size={12} color="#D4A843" />{f}</span>)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <div style={{textAlign:'center',marginBottom:'24px'}}>
                  <h2 style={{fontSize:'1.5rem',fontWeight:'bold',color:'#F5F5F5',margin:'0 0 4px'}}>Επιβεβαίωση</h2>
                </div>
                <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
                  <div className="lumos-card">
                    <p style={{color:'#888888',fontSize:'0.75rem',fontWeight:'500',textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:'12px'}}>Στοιχεία</p>
                    {[['Όνομα', form.full_name], ['Email', form.email], ['Τηλέφωνο', form.phone]].map(([l, v]) => (
                      <div key={l} style={{display:'flex',justifyContent:'space-between',marginBottom:'8px'}}>
                        <span style={{color:'#888888',fontSize:'0.875rem'}}>{l}</span>
                        <span style={{color:'#F5F5F5',fontSize:'0.875rem',fontWeight:'500'}}>{v}</span>
                      </div>
                    ))}
                  </div>
                  <div className="lumos-card">
                    <p style={{color:'#888888',fontSize:'0.75rem',fontWeight:'500',textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:'12px'}}>Πακέτο</p>
                    <div style={{display:'flex',justifyContent:'space-between',marginBottom:'8px'}}>
                      <span style={{color:'#888888',fontSize:'0.875rem'}}>Πακέτο</span>
                      <span style={{color:'#D4A843',fontWeight:'600'}}>{selectedPlan?.name}</span>
                    </div>
                    <div style={{display:'flex',justifyContent:'space-between'}}>
                      <span style={{color:'#888888',fontSize:'0.875rem'}}>Τιμή</span>
                      <span style={{color:'#F5F5F5',fontWeight:'600'}}>€{selectedPlan?.price}{selectedPlan?.period}</span>
                    </div>
                  </div>
                  <div style={{background:'rgba(212,168,67,0.05)',border:'1px solid rgba(212,168,67,0.2)',borderRadius:'12px',padding:'16px'}}>
                    <p style={{color:'#D4A843',fontSize:'0.75rem',fontWeight:'600',marginBottom:'4px',textTransform:'uppercase'}}>Πολιτική Ακύρωσης</p>
                    <p style={{color:'#888888',fontSize:'0.75rem',lineHeight:'1.5',margin:0}}>Τα μαθήματα δεν αναπληρώνονται εάν ακυρωθούν τελευταία στιγμή, εκτός λόγων υγείας.</p>
                  </div>
                  <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'12px',padding:'16px'}}>
                    <p style={{color:'#F5F5F5',fontSize:'0.75rem',fontWeight:'600',marginBottom:'4px'}}>📌 Σημαντικό</p>
                    <p style={{color:'#888888',fontSize:'0.75rem',lineHeight:'1.5',margin:0}}>Επίλεξε τις σταθερές εβδομαδιαίες ώρες προπόνησής σου. Για αλλαγές, στέλνεις αίτημα προς έγκριση.</p>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div style={{marginTop:'16px',background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.2)',borderRadius:'12px',padding:'12px 16px'}}>
                <p style={{color:'#F87171',fontSize:'0.875rem',display:'flex',alignItems:'center',gap:'8px',margin:0}}><AlertCircle size={16} />{error}</p>
              </div>
            )}

            {step < STEPS.length - 1 ? (
              <div style={{display:'flex',gap:'12px',marginTop:'24px'}}>
                {step > 0 && (
                  <button type="button" onClick={() => setStep(s => s - 1)} disabled={loading} className="btn-secondary" style={{flex:1}}>
                    <ArrowLeft size={16} />Πίσω
                  </button>
                )}
                <button type="button" onClick={handleNext} className="btn-primary" style={{flex:1}}>
                  Επόμενο<ArrowRight size={16} />
                </button>
              </div>
            ) : form.selected_plan === 'lumos-premium' ? (
              <div style={{display:'flex',gap:'12px',marginTop:'24px'}}>
                <button type="button" onClick={() => setStep(s => s - 1)} disabled={loading} className="btn-secondary" style={{flex:1}}><ArrowLeft size={16} />Πίσω</button>
                <button type="button" onClick={() => handleSubmit('card')} disabled={loading} className="btn-primary" style={{flex:1}}>{loading ? <Loader2 size={20} className="animate-spin" /> : <>Υποβολή<ArrowRight size={16} /></>}</button>
              </div>
            ) : (
              <div style={{display:'flex',flexDirection:'column',gap:'10px',marginTop:'24px'}}>
                <button type="button" onClick={() => handleSubmit('card')} disabled={loading} className="btn-primary" style={{width:'100%'}}>
                  {loading ? <Loader2 size={20} className="animate-spin" /> : <>Πληρωμή με κάρτα<ArrowRight size={16} /></>}
                </button>
                <button type="button" onClick={() => handleSubmit('cash')} disabled={loading} className="btn-secondary" style={{width:'100%'}}>
                  Θα πληρώσω με μετρητά
                </button>
                <button type="button" onClick={() => setStep(s => s - 1)} disabled={loading} className="btn-secondary" style={{width:'100%',opacity:0.7,border:'none'}}>
                  <ArrowLeft size={16} />Πίσω
                </button>
              </div>
            )}
          </div>

          <p style={{textAlign:'center',color:'#888888',fontSize:'0.875rem',marginTop:'24px'}}>
            Έχεις ήδη λογαριασμό; <Link href="/login" style={{color:'#D4A843',fontWeight:'500',textDecoration:'none'}}>Σύνδεση</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  return <Suspense><RegisterForm /></Suspense>
}
export const dynamic = 'force-dynamic'
