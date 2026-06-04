import Link from 'next/link'
import { ArrowRight, Users, Clock, Shield, Star } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0A]/80 backdrop-blur-md border-b border-[#2A2A2A]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <span className="text-[#D4A843] font-bold text-xl tracking-widest">LUMOS GYM</span>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-ghost text-sm">Σύνδεση</Link>
            <Link href="/register" className="btn-primary text-sm px-5 py-2">Ξεκίνα τώρα</Link>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-[#D4A843]/10 border border-[#D4A843]/20 rounded-full px-4 py-2 mb-8">
            <div className="w-2 h-2 bg-[#D4A843] rounded-full animate-pulse" />
            <span className="text-[#D4A843] text-sm font-medium">Small Group Personal Training · Αθήνα</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-bold text-[#F5F5F5] mb-6 leading-tight">
            Προπόνηση που<br />
            <span className="text-[#D4A843]">φέρνει αποτελέσματα και αλλάζει ζωές</span>
          </h1>
          <p className="text-[#888888] text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Μικρά groups 2–3 ατόμων, σταθερές εβδομαδιαίες ώρες, προσωπική καθοδήγηση.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="btn-primary text-base px-8 py-4">
              Γίνε Μέλος <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="#pricing" className="btn-secondary text-base px-8 py-4">
              Δες τα Πακέτα
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 border-y border-[#2A2A2A]">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-8">
          {[
            { value: '2–3', label: 'Άτομα ανά group' },
            { value: '5', label: 'Ημέρες την εβδομάδα' },
            { value: '100%', label: 'Προσωπική καθοδήγηση' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-[#D4A843] mb-1">{stat.value}</div>
              <div className="text-[#888888] text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#F5F5F5] mb-3">Πώς λειτουργεί</h2>
            <p className="text-[#888888]">Τρία βήματα για να ξεκινήσεις</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { step: '01', icon: <Users className="w-6 h-6" />, title: 'Εγγραφή & Πακέτο', desc: 'Δήλωσε τα στοιχεία σου και διάλεξε το membership που σου ταιριάζει.' },
              { step: '02', icon: <Shield className="w-6 h-6" />, title: 'Πληρωμή Online', desc: 'Ασφαλής πληρωμή μέσω Stripe. Μηνιαία συνδρομή.' },
              { step: '03', icon: <Clock className="w-6 h-6" />, title: 'Κλείσε τις Ώρες σου', desc: 'Διάλεξε τις σταθερές εβδομαδιαίες ώρες σου. Αυτές είναι η θέση σου.' },
            ].map((item) => (
              <div key={item.step} className="lumos-card relative overflow-hidden group hover:border-[#D4A843]/40 transition-colors duration-300">
                <div className="absolute top-4 right-4 text-5xl font-bold text-[#2A2A2A] group-hover:text-[#D4A843]/20 transition-colors duration-300">{item.step}</div>
                <div className="text-[#D4A843] mb-4">{item.icon}</div>
                <h3 className="text-[#F5F5F5] font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-[#888888] text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-20 px-4 bg-[#141414]/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-[#F5F5F5] mb-3">Πακέτα Συνδρομής</h2>
            <p className="text-[#888888]">Σταθερές εβδομαδιαίες ώρες — όχι drop-in</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="lumos-card flex flex-col hover:border-[#D4A843]/40 transition-colors duration-300">
              <div className="mb-6">
                <p className="text-[#D4A843] text-sm font-medium tracking-wider mb-2">LUMOS 2x</p>
                <div className="flex items-end gap-1 mb-3">
                  <span className="text-4xl font-bold text-[#F5F5F5]">€75</span>
                  <span className="text-[#888888] mb-1">/μήνα</span>
                </div>
                <p className="text-[#888888] text-sm">2 σταθερές προπονήσεις την εβδομάδα</p>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {['2 sessions / εβδομάδα', 'Small group (max 3)', 'Personal coaching'].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-[#888888]">
                    <Star className="w-3.5 h-3.5 text-[#D4A843] flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <Link href="/register?plan=lumos-2x" className="btn-secondary w-full">Επίλεξε</Link>
            </div>

            <div className="lumos-card flex flex-col border-[#D4A843] relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#D4A843]" />
              <div className="absolute top-4 right-4">
                <span className="bg-[#D4A843] text-[#0A0A0A] text-xs font-bold px-2 py-1 rounded-full">ΔΗΜΟΦΙΛΕΣ</span>
              </div>
              <div className="mb-6">
                <p className="text-[#D4A843] text-sm font-medium tracking-wider mb-2">LUMOS 3x</p>
                <div className="flex items-end gap-1 mb-3">
                  <span className="text-4xl font-bold text-[#F5F5F5]">€110</span>
                  <span className="text-[#888888] mb-1">/μήνα</span>
                </div>
                <p className="text-[#888888] text-sm">3 σταθερές προπονήσεις την εβδομάδα</p>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {['3 sessions / εβδομάδα', 'Small group (max 3)', 'Personal coaching', 'Ταχύτερα αποτελέσματα'].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-[#888888]">
                    <Star className="w-3.5 h-3.5 text-[#D4A843] flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <Link href="/register?plan=lumos-3x" className="btn-primary w-full">
                Επίλεξε <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lumos-card flex flex-col hover:border-[#D4A843]/40 transition-colors duration-300">
              <div className="mb-6">
                <p className="text-[#D4A843] text-sm font-medium tracking-wider mb-2">LUMOS Premium</p>
                <div className="flex items-end gap-1 mb-3">
                  <span className="text-4xl font-bold text-[#F5F5F5]">Custom</span>
                </div>
                <p className="text-[#888888] text-sm">Προσαρμοσμένο πλάνο για σένα</p>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {['Εξατομικευμένο πρόγραμμα', 'Ευέλικτες ώρες', 'Προτεραιότητα κράτησης'].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-[#888888]">
                    <Star className="w-3.5 h-3.5 text-[#D4A843] flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <a href="mailto:info@lumosgym.gr" className="btn-secondary w-full">Επικοινωνία</a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-[#F5F5F5] mb-4">Έτοιμος να ξεκινήσεις;</h2>
          <p className="text-[#888888] mb-8">Οι θέσεις είναι περιορισμένες. Κάθε slot έχει max 3 άτομα.</p>
          <Link href="/register" className="btn-primary text-base px-8 py-4 mx-auto">
            Κλείσε τη Θέση σου <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#2A2A2A] py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-[#D4A843] font-bold tracking-widest">LUMOS GYM</span>
          <p className="text-[#888888] text-sm">© {new Date().getFullYear()} LUMOS GYM. Όλα τα δικαιώματα διατηρούνται.</p>
        </div>
      </footer>
    </div>
  )
}
