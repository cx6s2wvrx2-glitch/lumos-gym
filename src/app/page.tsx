'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowDown, ArrowRight, Clock3, MoveUpRight, ShieldCheck, UsersRound } from 'lucide-react'

const plans = [
  { name: 'LUMOS 1x', price: '€50', cadence: '1 session / εβδομάδα', features: ['Small group έως 3', 'Personal coaching'], href: '/register?plan=lumos-1x' },
  { name: 'LUMOS 2x', price: '€85', cadence: '2 sessions / εβδομάδα', features: ['Small group έως 3', 'Personal coaching'], href: '/register?plan=lumos-2x' },
  { name: 'LUMOS 3x', price: '€120', cadence: '3 sessions / εβδομάδα', features: ['Small group έως 3', 'Personal coaching', 'Ταχύτερη πρόοδος'], featured: true, href: '/register?plan=lumos-3x' },
]

export default function LandingPage() {
  const [pointer, setPointer] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (event: MouseEvent) => {
      setPointer({
        x: (event.clientX / window.innerWidth - 0.5) * 2,
        y: (event.clientY / window.innerHeight - 0.5) * 2,
      })
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  useEffect(() => {
    const elements = document.querySelectorAll('[data-reveal]')
    const observer = new IntersectionObserver(
      entries => entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible')
      }),
      { threshold: 0.14 }
    )
    elements.forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return (
    <main className="lumos-page">
      <nav className="lumos-nav">
        <Link href="/" className="lumos-brand">
          <Image src="/logo.png" alt="LUMOS GYM" width={38} height={38} />
          <span>LUMOS</span>
        </Link>

        <div className="lumos-navlinks">
          <Link href="/coach">Ο Coach</Link>
          <Link href="/results">Αποτελέσματα</Link>
          <Link href="/contact">Επικοινωνία</Link>
        </div>

        <div className="lumos-nav-actions">
          <Link href="/login" className="nav-login">Σύνδεση</Link>
          <Link href="/register" className="nav-cta">Ξεκίνα τώρα <ArrowRight size={15} /></Link>
        </div>
      </nav>

      <section className="cinematic-hero">
        <div className="hero-media">
          <video autoPlay muted loop playsInline preload="metadata" aria-hidden="true">
            <source src="/gym-bg.mp4" type="video/mp4" />
          </video>
          <div className="hero-vignette" />
          <div className="hero-grain" />
          <div className="hero-grid" />
        </div>

        <div
          className="hero-orbit hero-orbit-one"
          style={{ transform: `translate3d(${pointer.x * 16}px, ${pointer.y * 10}px, 0) rotateX(${pointer.y * -3}deg) rotateY(${pointer.x * 4}deg)` }}
        />
        <div
          className="hero-orbit hero-orbit-two"
          style={{ transform: `translate3d(${pointer.x * -26}px, ${pointer.y * -18}px, 0) rotateX(${pointer.y * 5}deg) rotateY(${pointer.x * -5}deg)` }}
        />

        <div className="hero-content">
          <div className="hero-kicker"><span /> SMALL GROUP PERSONAL TRAINING · ΑΘΗΝΑ</div>
          <p className="hero-index">01 / 04</p>
          <h1>
            TRAIN
            <span>WITH</span>
            <strong>PURPOSE.</strong>
          </h1>
          <p className="hero-copy">
            Μικρά groups. Προσωπική καθοδήγηση. Σταθερή προπόνηση.
            <br />Ένα studio σχεδιασμένο για πραγματική πρόοδο.
          </p>
          <div className="hero-actions">
            <Link href="/register" className="gold-button">Γίνε Μέλος <ArrowRight size={18} /></Link>
            <Link href="#experience" className="ghost-button">Δες το LUMOS</Link>
          </div>
        </div>

        <div className="hero-bottom">
          <span>SCROLL TO EXPLORE</span>
          <ArrowDown size={16} />
          <span className="hero-location">ATHENS / GR</span>
        </div>
      </section>

      <section id="experience" className="manifesto-section">
        <div className="section-no">02 / 04</div>
        <div className="manifesto-copy" data-reveal>
          <p className="eyebrow">THE LUMOS METHOD</p>
          <h2>Δεν έρχεσαι απλώς να γυμναστείς.</h2>
          <p>
            Έρχεσαι για να προπονηθείς σωστά. Με coach δίπλα σου,
            μικρό group και συγκεκριμένο στόχο σε κάθε προπόνηση.
          </p>
        </div>

        <div className="method-stage" data-reveal>
          <div className="method-card method-card-back" />
          <div className="method-card method-card-main">
            <span>03</span>
            <div>
              <small>PEOPLE / SESSION</small>
              <strong>MAX 3</strong>
            </div>
            <UsersRound size={26} />
          </div>
          <div className="method-line" />
        </div>
      </section>

      <section className="numbers-section">
        <div className="section-no">03 / 04</div>
        <div className="number-grid">
          <article data-reveal><strong>2–3</strong><span>άτομα ανά group</span></article>
          <article data-reveal><strong>5</strong><span>ημέρες την εβδομάδα</span></article>
          <article data-reveal><strong>100%</strong><span>προσωπική καθοδήγηση</span></article>
        </div>
      </section>

      <section className="process-section">
        <div className="section-heading" data-reveal>
          <p className="eyebrow">SIMPLE. FOCUSED. PERSONAL.</p>
          <h2>Η διαδικασία.</h2>
        </div>

        <div className="process-list">
          {[
            ['01', 'Εγγραφή & πακέτο', 'Δήλωσε τα στοιχεία σου και διάλεξε το membership που σου ταιριάζει.', UsersRound],
            ['02', 'Πληρωμή online', 'Ασφαλής πληρωμή μέσω Stripe, εφάπαξ κάθε μήνα.', ShieldCheck],
            ['03', 'Κλείσε τις ώρες σου', 'Διάλεξε τις σταθερές πρωινές ή απογευματινές ώρες σου.', Clock3],
          ].map(([number, title, text, Icon]) => (
            <article className="process-row" data-reveal key={number as string}>
              <span className="process-number">{number as string}</span>
              <Icon size={22} />
              <div>
                <h3>{title as string}</h3>
                <p>{text as string}</p>
              </div>
              <MoveUpRight size={22} className="process-arrow" />
            </article>
          ))}
        </div>
      </section>

      <section id="pricing" className="pricing-section">
        <div className="section-heading pricing-heading" data-reveal>
          <p className="eyebrow">CHOOSE YOUR FREQUENCY</p>
          <h2>Το πλάνο σου.</h2>
          <p>Σταθερές ώρες. Σταθερή προπόνηση. Σοβαρά αποτελέσματα.</p>
        </div>

        <div className="plans-grid">
          {plans.map(plan => (
            <article className={`plan-card ${plan.featured ? 'featured' : ''}`} data-reveal key={plan.name}>
              {plan.featured && <div className="plan-badge">MOST POPULAR</div>}
              <p className="plan-name">{plan.name}</p>
              <div className="plan-price">{plan.price}<small>/μήνα</small></div>
              <p className="plan-cadence">{plan.cadence}</p>
              <div className="plan-divider" />
              {plan.features.map(feature => <span className="plan-feature" key={feature}>+</span>)}
              <div className="plan-features">
                {plan.features.map(feature => <span key={feature}>{feature}</span>)}
              </div>
              <Link href={plan.href} className={plan.featured ? 'gold-button plan-button' : 'outline-button plan-button'}>
                Επίλεξε <ArrowRight size={16} />
              </Link>
            </article>
          ))}
          <article className="plan-card premium-card" data-reveal>
            <p className="plan-name">LUMOS PREMIUM</p>
            <div className="plan-price word-price">CUSTOM</div>
            <p className="plan-cadence">Για εξατομικευμένη προπόνηση.</p>
            <div className="plan-divider" />
            <div className="plan-features">
              <span>Εξατομικευμένο πρόγραμμα</span>
              <span>Ευέλικτες ώρες</span>
              <span>Προτεραιότητα κράτησης</span>
            </div>
            <a href="mailto:info@lumosgym.gr" className="outline-button plan-button">Επικοινωνία <ArrowRight size={16} /></a>
          </article>
        </div>
      </section>

      <section className="final-cta">
        <div className="final-bg" />
        <div className="final-content" data-reveal>
          <p className="eyebrow">READY WHEN YOU ARE</p>
          <h2>MAKE YOUR<br /><span>MOVE.</span></h2>
          <p>Οι θέσεις είναι περιορισμένες. Κάθε slot έχει max 3 άτομα.</p>
          <Link href="/register" className="gold-button">Κλείσε τη θέση σου <ArrowRight size={18} /></Link>
        </div>
      </section>

      <footer className="lumos-footer">
        <div className="lumos-brand"><Image src="/logo.png" alt="LUMOS GYM" width={32} height={32} /><span>LUMOS</span></div>
        <span>ATHENS / GREECE</span>
        <span>© {new Date().getFullYear()} LUMOS GYM</span>
      </footer>
    </main>
  )
}
