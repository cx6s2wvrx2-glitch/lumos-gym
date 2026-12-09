'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Phone, Target, Clock, CheckCircle2 } from 'lucide-react'

const CALENDLY = 'https://calendly.com/nick7back/ngianno-coaching'

export default function InterestPage() {
  useEffect(() => {
    // load Calendly inline embed widget
    const css = document.createElement('link')
    css.rel = 'stylesheet'; css.href = 'https://assets.calendly.com/assets/external/widget.css'
    document.head.appendChild(css)
    const s = document.createElement('script')
    s.src = 'https://assets.calendly.com/assets/external/widget.js'; s.async = true
    document.body.appendChild(s)
    return () => { try { document.head.removeChild(css); document.body.removeChild(s) } catch {} }
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: '#060b0a', color: '#F2EFE8' }}>
      {/* NAV */}
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, background: 'rgba(6,11,10,0.92)', backdropFilter: 'blur(14px)', borderBottom: '1px solid #1b2a26' }}>
        <div className="lm-nav">
          <Link href="/" style={{ display: 'flex', alignItems: 'center' }}>
            <Image src="/logo.png" alt="THRV" width={140} height={36} style={{ objectFit: 'contain', height: '36px', width: 'auto' }} />
          </Link>
          <div className="lm-navlinks">
            <Link href="/" style={{ color: '#b9b4ab', textDecoration: 'none', fontSize: '0.875rem' }}>Αρχική</Link>
            <a href="/site/coach.html" style={{ color: '#b9b4ab', textDecoration: 'none', fontSize: '0.875rem' }}>Ο Coach</a>
            <a href="/site/results.html" style={{ color: '#b9b4ab', textDecoration: 'none', fontSize: '0.875rem' }}>Τα Αποτελέσματά μας</a>
            <a href="/#online" style={{ color: '#b9b4ab', textDecoration: 'none', fontSize: '0.875rem' }}>Online Coaching</a>
          </div>
          <Link href="/register" className="cine-btnp" style={{ padding: '9px 20px', fontSize: '0.85rem' }}>Εγγραφή</Link>
        </div>
      </nav>

      <div style={{ maxWidth: '1040px', margin: '0 auto', padding: '130px 24px 90px' }}>
        {/* HERO */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(79,209,197,.1)', border: '1px solid rgba(79,209,197,.3)', borderRadius: '999px', padding: '8px 20px', marginBottom: '24px', fontSize: '.78rem', fontWeight: 600, letterSpacing: '.1em', color: '#8FF0E4' }}>
            ΔΩΡΕΑΝ · ΧΩΡΙΣ ΔΕΣΜΕΥΣΗ
          </div>
          <h1 style={{ fontSize: 'clamp(2.1rem,5.4vw,3.6rem)', fontWeight: 900, lineHeight: 1.08, letterSpacing: '-.03em', margin: '0 0 18px' }}>
            Κλείσε μια δωρεάν<br />
            <span style={{ background: 'linear-gradient(135deg,#4FD1C5,#8FF0E4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>15λεπτη γνωριμία</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,.7)', fontSize: '1.1rem', maxWidth: '560px', margin: '0 auto', lineHeight: 1.7 }}>
            Μιλάμε 15 λεπτά για το πού είσαι, τι θες να πετύχεις και ποιο είναι το σωστό επόμενο βήμα για σένα. Χωρίς πίεση.
          </p>
        </div>

        {/* what you get */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '16px', marginBottom: '44px' }}>
          {[
            { ic: <Target size={22} />, t: 'Ξεκαθαρίζουμε τον στόχο σου', d: 'Τι θες να πετύχεις και σε τι χρόνο.' },
            { ic: <CheckCircle2 size={22} />, t: 'Σου λέω το σωστό πλάνο', d: 'Γυμναστήριο στην Αθήνα ή online coaching.' },
            { ic: <Clock size={22} />, t: 'Μόνο 15 λεπτά', d: 'Γρήγορα, ουσιαστικά, μέσω Zoom.' },
          ].map(x => (
            <div key={x.t} style={{ background: '#0e0e10', border: '1px solid #1e1e21', borderRadius: '16px', padding: '24px' }}>
              <div style={{ color: '#4FD1C5', marginBottom: '12px' }}>{x.ic}</div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 6px' }}>{x.t}</h3>
              <p style={{ color: '#8A857B', fontSize: '0.9rem', lineHeight: 1.5, margin: 0 }}>{x.d}</p>
            </div>
          ))}
        </div>

        {/* CALENDLY INLINE EMBED */}
        <div style={{ background: '#0b1512', border: '1px solid #17241f', borderRadius: '22px', overflow: 'hidden', padding: '8px' }}>
          <div
            className="calendly-inline-widget"
            data-url={`${CALENDLY}?hide_gdpr_banner=1&background_color=0b1512&text_color=f2efe8&primary_color=4fd1c5`}
            style={{ minWidth: '320px', height: '720px' }}
          />
        </div>

        {/* fallback / contact */}
        <div style={{ textAlign: 'center', marginTop: '32px' }}>
          <p style={{ color: '#8A857B', fontSize: '0.9rem', marginBottom: '10px' }}>Δεν σου ταιριάζει κάποια ώρα; Γράψε μου απευθείας.</p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="https://instagram.com/n_gianno_" target="_blank" rel="noopener" className="cine-btno" style={{ padding: '12px 22px' }}>@n_gianno_</a>
            <a href="mailto:nick7back@hotmail.com" className="cine-btno" style={{ padding: '12px 22px' }}><Phone size={16} /> Email</a>
          </div>
        </div>
      </div>

      <footer style={{ borderTop: '1px solid #1c1c1e', padding: '28px 24px', textAlign: 'center' }}>
        <p style={{ color: '#8A857B', fontSize: '0.85rem', margin: 0 }}>© {new Date().getFullYear()} THRV. Όλα τα δικαιώματα διατηρούνται.</p>
      </footer>
    </div>
  )
}
