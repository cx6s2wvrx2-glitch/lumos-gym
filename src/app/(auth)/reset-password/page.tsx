'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

export default function ResetPasswordPage() {
  const router = useRouter()
  const supabase = createClient()
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') setReady(true)
    })
    supabase.auth.getSession().then(({ data }) => { if (data.session) setReady(true) })
    return () => { sub.subscription.unsubscribe() }
  }, [supabase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 6) { setError('Ο κωδικός πρέπει να έχει τουλάχιστον 6 χαρακτήρες.'); return }
    setLoading(true); setError(null)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) { setError('Κάτι πήγε στραβά. Ζήτα νέο σύνδεσμο.'); return }
    setDone(true)
    setTimeout(() => router.push('/login'), 2000)
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col">
      <div className="p-6">
        <Link href="/" className="text-[#D4A843] font-bold text-xl tracking-widest">LUMOS GYM</Link>
      </div>
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#F5F5F5] mb-2">Νέος κωδικός</h1>
            <p className="text-[#888888]">Όρισε τον νέο σου κωδικό.</p>
          </div>
          <div className="lumos-card">
            {done ? (
              <div className="text-center py-4">
                <p className="text-[#F5F5F5] mb-2">Ο κωδικός άλλαξε!</p>
                <p className="text-[#888888] text-sm">Σε στέλνουμε στη σελίδα σύνδεσης...</p>
              </div>
            ) : !ready ? (
              <div className="text-center py-4">
                <p className="text-[#888888] text-sm">Άνοιξε αυτή τη σελίδα από τον σύνδεσμο που σου ήρθε στο email. Αν έληξε, ζήτα νέο από «Ξέχασες τον κωδικό;».</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="lumos-label">Νέος κωδικός</label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="lumos-input pr-12" placeholder="••••••••" required />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888888] hover:text-[#F5F5F5]">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                {error && <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3"><p className="text-red-400 text-sm">{error}</p></div>}
                <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Αποθήκευση</span>}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
export const dynamic = 'force-dynamic'
