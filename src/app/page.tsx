'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Check, ChevronDown, Instagram, Mail, MapPin, Play, Sparkles } from 'lucide-react'

export default function LandingPage(){
  useEffect(()=>{
    const o=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('is-visible')),{threshold:.12})
    document.querySelectorAll('.lumos-reveal').forEach(e=>o.observe(e))
    return()=>o.disconnect()
  },[])
  return <main className="lumos-site">
    <nav className="lumos-nav">
      <Link href="/" className="brand"><Image src="/logo.png" alt="LUMOS GYM" width={42} height={42}/><span>LUMOS</span></Link>
      <div className="nav-links"><Link href="/">Αρχική</Link><Link href="/coach">Ο Coach</Link><Link href="/results">Αποτελέσματα</Link><Link href="/contact">Επικοινωνία</Link></div>
      <div className="nav-actions"><Link href="/login" className="login">Σύνδεση</Link><Link href="/register" className="nav-cta">Ξεκίνα τώρα <ArrowRight size={16}/></Link></div>
    </nav>

    <section className="hero">
      <video className="hero-video" autoPlay muted loop playsInline><source src="/gym-bg.mp4" type="video/mp4"/></video>
      <div className="hero-shade"/>
      <div className="hero-content">
        <div className="eyebrow"><span className="dot"/> SMALL GROUP PERSONAL TRAINING · ΑΘΗΝΑ</div>
        <p className="hero-kicker">TRAIN WITH PURPOSE.</p>
        <h1>Η προπόνηση<br/><em>αλλιώς.</em></h1>
        <p className="hero-copy">Μικρά groups. Προσωπική καθοδήγηση. Σταθερό πρόγραμμα. Προπόνηση σχεδιασμένη για να βλέπεις και να νιώθεις τη διαφορά.</p>
        <div className="hero-buttons"><Link href="/register" className="gold-btn">Γίνε μέλος <ArrowRight size={19}/></Link><a href="#experience" className="ghost-btn"><Play size={16}/> Δες την εμπειρία</a></div>
      </div>
      <div className="hero-meta"><span>01 / 05</span><span>SCROLL TO EXPLORE</span></div>
      <a className="scroll-cue" href="#experience"><ChevronDown size={20}/></a>
    </section>

    <section id="experience" className="statement">
      <div className="statement-line"/>
      <div className="statement-grid">
        <p className="section-index">01 — THE LUMOS METHOD</p>
        <h2>Δεν χρειάζεσαι<br/><span>περισσότερη προπόνηση.</span><br/>Χρειάζεσαι τη σωστή.</h2>
        <p className="statement-copy">Στο LUMOS κάθε προπόνηση έχει λόγο. Δουλεύεις σε μικρό group, με coach δίπλα σου, σε συγκεκριμένες ώρες και με πρόγραμμα που χτίζεται πάνω στην πρόοδό σου.</p>
      </div>
    </section>

    <section className="numbers">
      <div className="number-card lumos-reveal"><strong>2–3</strong><span>άτομα / group</span></div>
      <div className="number-card lumos-reveal"><strong>5</strong><span>ημέρες / εβδομάδα</span></div>
      <div className="number-card lumos-reveal"><strong>100%</strong><span>προσωπική καθοδήγηση</span></div>
    </section>

    <section className="method">
      <div className="method-head"><p className="section-index">02 — HOW IT WORKS</p><h2>Μπες.<br/><em>Δούλεψε.</em><br/>Προχώρησε.</h2></div>
      <div className="method-list">
        {[
          ['01','Βρες το πακέτο σου','Διάλεξε τη συχνότητα που ταιριάζει στη ζωή σου.'],
          ['02','Κλείσε τη θέση σου','Η θέση σου ανήκει σε συγκεκριμένο group και σταθερές ώρες.'],
          ['03','Ξεκίνα να προχωράς','Ο coach σε καθοδηγεί σε κάθε προπόνηση και παρακολουθεί την εξέλιξή σου.']
        ].map(x=><div className="method-row lumos-reveal" key={x[0]}><span>{x[0]}</span><div><h3>{x[1]}</h3><p>{x[2]}</p></div><ArrowRight className="method-arrow"/></div>)}
      </div>
    </section>

    <section className="visual-break">
      <video autoPlay muted loop playsInline><source src="/gym-bg.mp4" type="video/mp4"/></video>
      <div className="visual-overlay"><span>FOCUS / FORM / PROGRESS</span><strong>MAKE<br/>YOURSELF<br/><em>STRONGER.</em></strong></div>
    </section>

    <section id="pricing" className="pricing">
      <div className="pricing-top"><div><p className="section-index">03 — MEMBERSHIPS</p><h2>Choose your<br/><em>frequency.</em></h2></div><p>Σταθερό πρόγραμμα. Μικρά groups. Χωρίς περιττά.</p></div>
      <div className="price-grid">
        {[
          ['LUMOS 1X','€50','1 προπόνηση / εβδομάδα',['Small group έως 3','Personal coaching','Σταθερή εβδομαδιαία ώρα']],
          ['LUMOS 2X','€85','2 προπονήσεις / εβδομάδα',['Small group έως 3','Personal coaching','Σταθερές εβδομαδιαίες ώρες']],
          ['LUMOS 3X','€120','3 προπονήσεις / εβδομάδα',['Small group έως 3','Personal coaching','Μέγιστη συχνότητα']],
          ['LUMOS PREMIUM','CUSTOM','Εξατομικευμένη συνεργασία',['Προσωπικό πρόγραμμα','Ευέλικτες ώρες','Priority booking']]
        ].map((p,i)=><div className={`price-card ${i===2?'featured':''}`} key={p[0]}>{i===2&&<span className="popular">ΔΗΜΟΦΙΛΕΣ</span>}<p className="price-name">{p[0]}</p><div className="price">{p[1]}{p[1]!=='CUSTOM'&&<small>/μήνα</small>}</div><p className="price-desc">{p[2]}</p><ul>{p[3].map(f=><li key={f}><Check size={15}/>{f}</li>)}</ul><Link href={i===3?'/contact':`/register?plan=lumos-${i+1}x`} className={i===2?'gold-btn':'outline-btn'}>{i===3?'Επικοινωνία':'Επίλεξε'} <ArrowRight size={16}/></Link></div>)}
      </div>
    </section>

    <section className="final-cta">
      <Sparkles size={18}/><p>04 — YOUR NEXT STEP</p>
      <h2>Έτοιμος να<br/><em>ξεκινήσεις;</em></h2>
      <p className="final-copy">Οι θέσεις στα groups είναι περιορισμένες. Κάνε το πρώτο βήμα.</p>
      <Link href="/register" className="gold-btn big">Κλείσε τη θέση σου <ArrowRight size={20}/></Link>
    </section>

    <footer className="lumos-footer"><div className="footer-brand"><Image src="/logo.png" alt="LUMOS GYM" width={38} height={38}/><span>LUMOS GYM</span></div><div className="footer-links"><Link href="/coach">Coach</Link><Link href="/results">Αποτελέσματα</Link><Link href="/contact">Επικοινωνία</Link></div><div className="footer-social"><Instagram size={17}/><Mail size={17}/><MapPin size={17}/></div><p>© {new Date().getFullYear()} LUMOS GYM</p></footer>
  </main>
}
