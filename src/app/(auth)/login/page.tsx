'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError('Λάθος email ή κωδικός.'); setLoading(false); return }
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
    if (profile?.role === 'admin') router.push('/admin')
    else router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col">
      <div className="p-6">
        <Link href="/" className="text-[#D4A843] font-bold text-xl tracking-widest">LUMOS GYM</Link>
      </div>
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#F5F5F5] mb-2">Καλώς ήρθες</h1>
            <p className="text-[#888888]">Σύνδεσε τον λογαριασμό σου</p>
          </div>
          <div className="lumos-card">
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="lumos-label">Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="lumos-input" placeholder="name@example.com" required />
              </div>
              <div>
                <label className="lumos-label">Κωδικός</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="lumos-input pr-12" placeholder="••••••••" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#888888] hover:text-[#F5F5F5]">
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div className="text-right -mt-2">
                <Link href="/forgot-password" className="text-[#888888] hover:text-[#D4A843] text-sm">Ξέχασες τον κωδικό;</Link>
              </div>
              {error && <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3"><p className="text-red-400 text-sm">{error}</p></div>}
              <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><span>Σύνδεση</span><ArrowRight className="w-5 h-5" /></>}
              </button>
            </form>
          </div>
          <p className="text-center text-[#888888] text-sm mt-6">
            Δεν έχεις λογαριασμό; <Link href="/register" className="text-[#D4A843] hover:text-[#E8C46A] font-medium">Εγγραφή</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
export const dynamic = 'force-dynamic'
