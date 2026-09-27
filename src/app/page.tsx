'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Users, Clock, Shield, Star } from 'lucide-react'

export default function LandingPage() {
  const scene = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = scene.current
    if (!root) return
    const move = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - .5) * 2
      const y = (e.clientY / window.innerHeight - .5) * 2
      root.style.setProperty('--mx', String(x))
      root.style.setProperty('--my', String(y))
    }
    const obs = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('visible')), {threshold:.12})
    document.querySelectorAll('.cv-reveal').forEach(el => obs.observe(el))
    window.addEventListener('mousemove', move, {passive:true})
    return () => { window.removeEventListener('mousemove', move); obs.disconnect() }
  }, [])
  const plans = [
    ['LUMOS 1x','€50',['1 session / εβδομάδα','Small group (max 3)','Personal coaching'],'/register?plan=lumos-1x'],
    ['LUMOS 2x','€85',['2 sessions / εβδομάδα','Small group (max 3)','Personal coaching'],'/register?plan=lumos-2x'],
    ['LUMOS 3x','€120',['3 sessions / εβδομάδα','Small group (max 3)','Personal coaching','Ταχύτερα αποτελέσματα'],'/register?plan=lumos-3x'],
    ['LUMOS Premium','Custom',['Εξατομικευμένο πρόγραμμα','Ευέλικτες ώρες','Προτεραιότητα κράτησης'],'mailto:info@lumosgym.gr']
  ]
  return <main ref={scene} className="cinematic-home">
    <nav className="cv-nav">
      <div className="cv-brand"><Image src="/logo.png" alt="LUMOS GYM" width={38} height={38}/><span>LUMOS</span></div>
      <div className="cv-links"><Link href="/">Αρχική</Link><Link href="/coach">Ο Coach</Link><Link href="/results">Τα Αποτελέσματά μας</Link><Link href="/contact">Επικοινωνία</Link></div>
      <div className="cv-actions"><Link href="/login" className="cv-login">Σύνδεση</Link><Link href="/register" className="cv-gold">Ξεκίνα τώρα</Link></div>
    </nav>

    <section className="cv-hero">
      <video autoPlay muted loop playsInline className="cv-video"><source src="/gym-bg.mp4" type="video/mp4"/></video>
      <div className="cv-noise"/><div className="cv-vignette"/>
      <div className="cv-grid"/>
      <div className="cv-orb cv-orb-a"/><div className="cv-orb cv-orb-b"/>
      <div className="cv-hero-content cv-reveal">
        <div className="cv-kicker"><i/> SMALL GROUP PERSONAL TRAINING <b>·</b> ΑΘΗΝΑ</div>
        <p className="cv-index">01 <span>/ 05</span></p>
        <h1>ΠΡΟΠΟΝΗΣΗ<br/><em>ΜΕ ΣΚΟΠΟ.</em></h1>
        <p className="cv-lead">Μικρά groups 2–3 ατόμων. Σταθερές ώρες. Προσωπική καθοδήγηση.<br/>Κάθε προπόνηση έχει λόγο να υπάρχει.</p>
        <div className="cv-ctas"><Link href="/register" className="cv-gold cv-cta">Γίνε Μέλος <ArrowRight size={18}/></Link><Link href="#pricing" className="cv-outline cv-cta">Δες τα Πακέτα</Link></div>
      </div>
      <div className="cv-scroll">SCROLL <span/></div>
      <div className="cv-hero-side">LUMOS / PERFORMANCE TRAINING</div>
    </section>

    <section className="cv-stats">
      <div className="cv-stat cv-reveal"><strong>2–3</strong><span>ΑΤΟΜΑ / GROUP</span></div>
      <div className="cv-stat cv-reveal"><strong>5</strong><span>ΗΜΕΡΕΣ / ΕΒΔΟΜΑΔΑ</span></div>
      <div className="cv-stat cv-reveal"><strong>100%</strong><span>ΠΡΟΣΩΠΙΚΗ ΚΑΘΟΔΗΓΗΣΗ</span></div>
    </section>

    <section className="cv-method">
      <div className="cv-section-head cv-reveal"><span>02 — THE METHOD</span><h2>Πώς λειτουργεί</h2><p>Τρία βήματα. Μία σταθερή διαδικασία.</p></div>
      <div className="cv-steps">
        {[
          ['01','Εγγραφή & Πακέτο','Δήλωσε τα στοιχεία σου και διάλεξε το membership που σου ταιριάζει.',<Users/>],
          ['02','Πληρωμή Online','Ασφαλής πληρωμή μέσω Stripe. Εφάπαξ κάθε μήνα, χωρίς αυτόματη χρέωση.',<Shield/>],
          ['03','Κλείσε τις Ώρες σου','Διάλεξε τις ώρες σου για όλο τον μήνα. Πρωινές και απογευματινές.',<Clock/>]
        ].map(([n,t,d,icon])=><article className="cv-step cv-reveal" key={n as string}><div className="cv-step-no">{n}</div><div className="cv-icon">{icon}</div><h3>{t}</h3><p>{d}</p></article>)}
      </div>
    </section>

    <section className="cv-marquee"><div>TRAIN SMART <b>·</b> MOVE BETTER <b>·</b> GET RESULTS <b>·</b> TRAIN SMART <b>·</b> MOVE BETTER <b>·</b> GET RESULTS</div></section>

    <section id="pricing" className="cv-pricing">
      <div className="cv-section-head cv-reveal"><span>03 — MEMBERSHIPS</span><h2>Πακέτα Συνδρομής</h2><p>Σταθερές ώρες — σοβαρά αποτελέσματα.</p></div>
      <div className="cv-plans">
        {plans.map(([name,price,features,href],i)=><article className={'cv-plan cv-reveal '+(i===2?'featured':'')} key={name}>
          {i===2&&<div className="cv-popular">ΔΗΜΟΦΙΛΕΣ</div>}
          <span className="cv-plan-name">{name}</span><div className="cv-price">{price}<small>{price!=='Custom'&&'/μήνα'}</small></div>
          <ul>{(features as string[]).map(f=><li key={f}><Star size={13}/>{f}</li>)}</ul>
          {href.startsWith('mailto')?<a className="cv-plan-btn" href={href}>Επικοινωνία</a>:<Link className="cv-plan-btn" href={href}>Επίλεξε {i===2&&<ArrowRight size={15}/>}</Link>}
        </article>)}
      </div>
    </section>

    <section className="cv-final cv-reveal"><div className="cv-final-ring"/><span>04 — YOUR NEXT MOVE</span><h2>Έτοιμος να<br/><em>ξεκινήσεις;</em></h2><p>Οι θέσεις είναι περιορισμένες. Κάθε slot έχει max 3 άτομα.</p><Link href="/register" className="cv-gold cv-cta">Κλείσε τη Θέση σου <ArrowRight size={18}/></Link></section>

    <footer className="cv-footer"><div className="cv-brand"><Image src="/logo.png" alt="LUMOS GYM" width={30} height={30}/><span>LUMOS</span></div><p>© {new Date().getFullYear()} LUMOS GYM. Όλα τα δικαιώματα διατηρούνται.</p></footer>
  </main>
}
