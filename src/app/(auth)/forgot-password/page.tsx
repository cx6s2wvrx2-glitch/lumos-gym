'use client'
import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { ArrowRight, Loader2 } from 'lucide-react'

export default function ForgotPasswordPage() {
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError(null)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/reset-password',
    })
    setLoading(false)
    if (error) { setError('Κάτι πήγε στραβά. Δοκίμασε ξανά.'); return }
    setSent(true)
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col">
      <div className="p-6">
        <Link href="/" className="text-[#D4A843] font-bold text-xl tracking-widest">LUMOS GYM</Link>
      </div>
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#F5F5F5] mb-2">Ξέχασες τον κωδικό;</h1>
            <p className="text-[#888888]">Βάλε το email σου και θα σου στείλουμε σύνδεσμο για νέο κωδικό.</p>
          </div>
          <div className="lumos-card">
            {sent ? (
              <div className="text-center py-4">
                <p className="text-[#F5F5F5] mb-2">Έλεγξε το email σου.</p>
                <p className="text-[#888888] text-sm">Σου στείλαμε σύνδεσμο για να ορίσεις νέο κωδικό. Αν δεν το βλέπεις, κοίτα και στα ανεπιθύμητα (spam).</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="lumos-label">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="lumos-input" placeholder="name@example.com" required />
                </div>
                {error && <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3"><p className="text-red-400 text-sm">{error}</p></div>}
                <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><span>Στείλε σύνδεσμο</span><ArrowRight className="w-5 h-5" /></>}
                </button>
              </form>
            )}
          </div>
          <p className="text-center text-[#888888] text-sm mt-6">
            <Link href="/login" className="text-[#D4A843] hover:text-[#E8C46A] font-medium">Πίσω στη σύνδεση</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
export const dynamic = 'force-dynamic'
