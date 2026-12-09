'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Users, Clock, Shield, Star } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function LandingPage() {
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).single()
      if (profile?.role === 'admin') setIsAdmin(true)
    })
  }, [])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mobile = window.innerWidth < 720
    let cleanupFns: Array<() => void> = []
    let rafId = 0

    // ---- load a script from CDN once ----
    function load(src: string): Promise<void> {
      return new Promise((resolve) => {
        if (document.querySelector(`script[data-cdn="${src}"]`)) { resolve(); return }
        const s = document.createElement('script')
        s.src = src; s.async = true; s.dataset.cdn = src
        s.onload = () => resolve(); s.onerror = () => resolve()
        document.head.appendChild(s)
      })
    }

    // ---- cinematic video (contain on desktop w/ black bars, cover on mobile) ----
    function setupVideo() {
      const hero = document.getElementById('cine-hero')
      const v = document.getElementById('cine-video') as HTMLVideoElement | null
      if (!hero || !v) return
      const mob = window.matchMedia('(max-width:759px)').matches
      v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '')
      v.style.objectFit = mob ? 'cover' : 'contain'
      v.style.objectPosition = mob ? 'center 30%' : 'center center'
      const p = v.play(); if (p && (p as Promise<void>).catch) (p as Promise<void>).catch(() => {})
    }

    async function boot() {
      setupVideo()
      if (reduce) {
        // no fancy motion: just reveal everything
        document.querySelectorAll('.reveal,.reveal-scale').forEach(el => el.classList.add('visible'))
        document.querySelectorAll('[data-count]').forEach(el => {
          const e = el as HTMLElement
          e.textContent = (e.dataset.pre || '') + (e.dataset.count || '') + (e.dataset.suf || '')
        })
        return
      }

      // ---- WebGL particle hero (Three.js from CDN) ----
      await load('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js')
      const THREE = (window as any).THREE
      let render: null | (() => void) = null
      let camRef: any = null, groupRef: any = null
      try {
        if (THREE) {
          const canvas = document.getElementById('cine-gl') as HTMLCanvasElement
          const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
          renderer.setSize(window.innerWidth, window.innerHeight)
          const scene = new THREE.Scene()
          const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100)
          camera.position.z = 6
          const group = new THREE.Group(); scene.add(group)
          const N = mobile ? 2600 : 6000
          const geo = new THREE.BufferGeometry()
          const pos = new Float32Array(N * 3), base = new Float32Array(N * 3)
          for (let i = 0; i < N; i++) {
            const t = i / N, inc = Math.acos(1 - 2 * t), az = Math.PI * (1 + Math.sqrt(5)) * i
            const r = 2.15 + (Math.random() - 0.5) * 0.12
            const x = r * Math.sin(inc) * Math.cos(az), y = r * Math.cos(inc), z = r * Math.sin(inc) * Math.sin(az)
            pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z
            base[i * 3] = x; base[i * 3 + 1] = y; base[i * 3 + 2] = z
          }
          geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
          const sprite = (() => {
            const c = document.createElement('canvas'); c.width = c.height = 64
            const g = c.getContext('2d')!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32)
            gr.addColorStop(0, 'rgba(143,240,228,1)'); gr.addColorStop(.4, 'rgba(79,209,197,.6)'); gr.addColorStop(1, 'rgba(79,209,197,0)')
            g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c)
          })()
          const mat = new THREE.PointsMaterial({ size: mobile ? 0.05 : 0.045, map: sprite, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: 0x8FF0E4, opacity: 0.72 })
          const points = new THREE.Points(geo, mat); group.add(points)
          const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), new THREE.MeshBasicMaterial({ color: 0x4FD1C5, wireframe: true, transparent: true, opacity: 0.12 }))
          group.add(ico)
          let mx = 0, my = 0, tmx = 0, tmy = 0
          const onMove = (e: MouseEvent) => { tmx = (e.clientX / window.innerWidth - 0.5); tmy = (e.clientY / window.innerHeight - 0.5) }
          const onResize = () => { renderer.setSize(window.innerWidth, window.innerHeight); camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix() }
          window.addEventListener('mousemove', onMove, { passive: true })
          window.addEventListener('resize', onResize)
          cleanupFns.push(() => { window.removeEventListener('mousemove', onMove); window.removeEventListener('resize', onResize); renderer.dispose() })
          const clock = new THREE.Clock()
          camRef = camera; groupRef = group
          render = () => {
            const e = clock.getElapsedTime()
            mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05
            group.rotation.y = e * 0.06 + mx * 0.6
            group.rotation.x = my * 0.5
            ico.rotation.y = -e * 0.1; ico.rotation.x = e * 0.05
            const p = geo.attributes.position.array as Float32Array
            for (let i = 0; i < N; i++) { const k = i * 3; const d = 1 + Math.sin(e * 1.2 + base[k] * 1.5 + base[k + 1] * 1.5) * 0.03; p[k] = base[k] * d; p[k + 1] = base[k + 1] * d; p[k + 2] = base[k + 2] * d }
            geo.attributes.position.needsUpdate = true
            renderer.render(scene, camera)
          }
        }
      } catch (err) {
        const c = document.getElementById('cine-gl'); if (c) (c as HTMLElement).style.display = 'none'
      }

      // ---- GSAP + ScrollTrigger from CDN ----
      await load('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js')
      await load('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js')
      const gsap = (window as any).gsap
      const ScrollTrigger = (window as any).ScrollTrigger

      if (gsap && ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger)
        gsap.ticker.add(() => { if (render) render() })
        gsap.ticker.lagSmoothing(0)
      } else if (render) {
        const loop = () => { render!(); rafId = requestAnimationFrame(loop) }; loop()
        cleanupFns.push(() => cancelAnimationFrame(rafId))
      }

      // split-text hero reveal
      document.querySelectorAll('[data-split]').forEach((el) => {
        const node = el as HTMLElement
        const txt = node.textContent || ''; node.textContent = ''
        txt.split('').forEach((ch) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch === ' ' ? ' ' : ch; node.appendChild(s) })
      })

      if (gsap) {
        const tl = gsap.timeline({ delay: 0.2 })
        tl.from('.cine-title .ch', { yPercent: 120, opacity: 0, duration: 1, ease: 'power4.out', stagger: 0.018 })
          .from('.cine-title .grad', { yPercent: 110, opacity: 0, duration: 1, ease: 'power4.out' }, 0.35)
          .from('.cine-eyebrow', { y: 20, opacity: 0, duration: .7, ease: 'power2.out' }, 0.1)
          .from('.cine-sub', { y: 20, opacity: 0, duration: .7, ease: 'power2.out' }, '-=0.5')
          .from('.cine-cta', { y: 20, opacity: 0, duration: .7, ease: 'power2.out' }, '-=0.4')

        if (ScrollTrigger) {
          ScrollTrigger.create({
            trigger: '#cine-hero', start: 'top top', end: '+=120%', scrub: 1, pin: false,
            onUpdate: (self: any) => {
              const p = self.progress
              if (camRef) camRef.position.z = 6 - p * 3.2
              if (groupRef) groupRef.rotation.z = p * 0.4
              const hi = document.getElementById('cine-heroIn')
              if (hi) { hi.style.opacity = String(Math.max(0, 1 - p * 1.4)); hi.style.transform = 'translateY(' + (-p * 60) + 'px) scale(' + (1 - p * 0.1) + ')' }
            }
          })
          gsap.utils.toArray('.reveal,.reveal-scale').forEach((el: any) => {
            gsap.to(el, { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } })
          })
          document.querySelectorAll('[data-count]').forEach((el) => {
            const e = el as HTMLElement
            const target = +(e.dataset.count || '0'), pre = e.dataset.pre || '', suf = e.dataset.suf || ''
            ScrollTrigger.create({
              trigger: e, start: 'top 85%', once: true, onEnter: () => {
                const o = { v: 0 }
                gsap.to(o, { v: target, duration: 1.4, ease: 'power2.out', onUpdate: () => { e.textContent = pre + Math.round(o.v) + suf } })
              }
            })
          })
          ScrollTrigger.create({ start: 40, onUpdate: (self: any) => { const n = document.getElementById('cine-nav'); if (n) n.classList.toggle('scrolled', self.scroll() > 40) } })
        }
      }

      // magnetic buttons (desktop, fine pointer)
      if (window.matchMedia('(pointer:fine)').matches) {
        document.querySelectorAll('.mag').forEach((b) => {
          const el = b as HTMLElement
          const mm = (e: MouseEvent) => { const r = el.getBoundingClientRect(); if (gsap) gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: .4 }) }
          const ml = () => { if (gsap) gsap.to(el, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1,0.4)' }) }
          el.addEventListener('mousemove', mm); el.addEventListener('mouseleave', ml)
          cleanupFns.push(() => { el.removeEventListener('mousemove', mm); el.removeEventListener('mouseleave', ml) })
        })
      }
    }

    boot()
    return () => { cleanupFns.forEach(fn => { try { fn() } catch {} }); if (rafId) cancelAnimationFrame(rafId) }
  }, [])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cine-bg)', position: 'relative' }}>
      {/* cinematic background layers */}
      <canvas id="cine-gl" />
      <div id="cine-vignette" />
      <div id="cine-grain" />

      <nav id="cine-nav" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, background: 'rgba(6,11,10,0.85)', backdropFilter: 'blur(14px)', borderBottom: '1px solid #1b2a26' }}>
        <div className="lm-nav">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Image src="/logo.png" alt="THRV" width={150} height={38} style={{ objectFit: 'contain', height: '38px', width: 'auto' }} />
          </div>
          <div className="lm-navlinks">
            <Link href="/" style={{ color: '#4FD1C5', textDecoration: 'none', fontSize: '0.875rem', fontWeight: '600' }}>Αρχική</Link>
            <a href="/site/coach.html" style={{ color: '#b9b4ab', textDecoration: 'none', fontSize: '0.875rem' }}>Ο Coach</a>
            <a href="/site/results.html" style={{ color: '#b9b4ab', textDecoration: 'none', fontSize: '0.875rem' }}>Τα Αποτελέσματά μας</a>
            <a href="/#online" style={{ color: '#b9b4ab', textDecoration: 'none', fontSize: '0.875rem' }}>Online Coaching</a>
            <a href="/site/contact.html" style={{ color: '#b9b4ab', textDecoration: 'none', fontSize: '0.875rem' }}>Επικοινωνία</a>
            <Link href="/interest" style={{ color: '#4FD1C5', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600 }}>Κλείσε Γνωριμία</Link>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {isAdmin && (
              <Link href="/admin" style={{ color: '#4FD1C5', textDecoration: 'none', padding: '8px 14px', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 700, border: '1px solid #4FD1C5' }}>Διαχείριση</Link>
            )}
            <Link href="/login" style={{ color: '#b9b4ab', textDecoration: 'none', padding: '8px 16px', borderRadius: '8px', fontSize: '0.875rem' }}>Σύνδεση</Link>
            <Link href="/register" className="cine-btnp" style={{ padding: '9px 20px', fontSize: '0.85rem' }}>Εγγραφή</Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section id="cine-hero" className="cine-hero">
        <video id="cine-video" autoPlay muted loop playsInline>
          <source src="/hero-desktop.mp4" type="video/mp4" />
        </video>
        <div className="cine-hov" />
        <div id="cine-heroIn" className="cine-hero-in">
          <div className="cine-eyebrow"><i /> SMALL GROUP PERSONAL TRAINING · ΑΘΗΝΑ</div>
          <h1 className="cine-title">
            <span className="ln"><span data-split>Προπόνηση που φέρνει</span></span>
            <span className="ln"><span className="grad">αποτελέσματα και αλλάζει ζωές</span></span>
          </h1>
          <p className="cine-sub">Μικρά groups 2–3 ατόμων, σταθερές εβδομαδιαίες ώρες, προσωπική καθοδήγηση.</p>
          <div className="cine-cta" style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/register" className="cine-btnp mag" style={{ padding: '16px 36px', fontSize: '1rem' }}>Γίνε Μέλος <ArrowRight size={20} /></Link>
            <a href="#pricing" className="cine-btng">Δες τα Πακέτα</a>
          </div>
        </div>
        <div className="cine-scrollcue"><span /></div>
      </section>

      {/* STATS */}
      <section className="cine-blk" style={{ paddingTop: '90px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '32px' }}>
          <div className="reveal" style={{ textAlign: 'center' }}>
            <div className="cine-statv"><span data-count="3" data-pre="2–">2–3</span></div>
            <div style={{ color: '#8A857B', marginTop: '8px' }}>Άτομα ανά group</div>
          </div>
          <div className="reveal" style={{ textAlign: 'center' }}>
            <div className="cine-statv"><span data-count="6">6</span></div>
            <div style={{ color: '#8A857B', marginTop: '8px' }}>Ημέρες την εβδομάδα</div>
          </div>
          <div className="reveal" style={{ textAlign: 'center' }}>
            <div className="cine-statv"><span data-count="100" data-suf="%">100%</span></div>
            <div style={{ color: '#8A857B', marginTop: '8px' }}>Προσωπική καθοδήγηση</div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="cine-blk">
        <div style={{ maxWidth: '1040px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 className="cine-h2 reveal">Πώς λειτουργεί</h2>
            <p className="cine-subh reveal">Τρία βήματα για να ξεκινήσεις</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '24px' }}>
            {[
              { step: '01', icon: <Users size={28} />, title: 'Εγγραφή & Πακέτο', desc: 'Δήλωσε τα στοιχεία σου και διάλεξε το membership που σου ταιριάζει.' },
              { step: '02', icon: <Shield size={28} />, title: 'Πληρωμή Online', desc: 'Ασφαλής πληρωμή μέσω Stripe. Εφάπαξ κάθε μήνα, χωρίς αυτόματη χρέωση.' },
              { step: '03', icon: <Clock size={28} />, title: 'Κλείσε τις Ώρες σου', desc: 'Διάλεξε τις ώρες σου για όλο τον μήνα. Πρωινές και απογευματινές.' },
            ].map(item => (
              <div key={item.step} className="cine-card reveal-scale">
                <div className="cine-cardnum">{item.step}</div>
                <div style={{ color: '#4FD1C5', marginBottom: '16px' }}>{item.icon}</div>
                <h3 style={{ color: '#F2EFE8', fontWeight: 700, fontSize: '1.25rem', marginBottom: '12px' }}>{item.title}</h3>
                <p style={{ color: '#8A857B', lineHeight: 1.6, margin: 0 }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="cine-blk">
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <p style={{ color: '#4FD1C5', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', fontSize: '0.8rem', marginBottom: '12px' }}>Ο χώρος μας</p>
            <h2 className="cine-h2 reveal">Εκεί που γίνεται η δουλειά</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '16px' }}>
            {['/gym-1.jpg', '/gym-2.jpg', '/gym-3.jpg'].map(src => (
              <div key={src} className="cine-gtile reveal-scale">
                <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="cine-blk">
        <div style={{ maxWidth: '1040px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 className="cine-h2 reveal">Πακέτα Συνδρομής</h2>
            <p className="cine-subh reveal">Σταθερές ώρες · σοβαρά αποτελέσματα</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(250px,1fr))', gap: '20px' }}>
            <div className="cine-pcard reveal-scale">
              <p className="cine-pname">THRV 1x</p>
              <div style={{ marginBottom: '22px' }}><span className="cine-price">€50</span><span className="cine-per">/μήνα</span></div>
              <ul className="cine-ul">{['1 session / εβδομάδα', 'Small group (max 3)', 'Personal coaching'].map(f => <li key={f}><Star size={14} color="#4FD1C5" />{f}</li>)}</ul>
              <Link href="/register?plan=lumos-1x" className="cine-btno">Επίλεξε</Link>
            </div>
            <div className="cine-pcard reveal-scale">
              <p className="cine-pname">THRV 2x</p>
              <div style={{ marginBottom: '22px' }}><span className="cine-price">€85</span><span className="cine-per">/μήνα</span></div>
              <ul className="cine-ul">{['2 sessions / εβδομάδα', 'Small group (max 3)', 'Personal coaching'].map(f => <li key={f}><Star size={14} color="#4FD1C5" />{f}</li>)}</ul>
              <Link href="/register?plan=lumos-2x" className="cine-btno">Επίλεξε</Link>
            </div>
            <div className="cine-pcard pop reveal-scale">
              <div className="cine-topbar" />
              <div className="cine-badge">ΔΗΜΟΦΙΛΕΣ</div>
              <p className="cine-pname">THRV 3x</p>
              <div style={{ marginBottom: '22px' }}><span className="cine-price">€120</span><span className="cine-per">/μήνα</span></div>
              <ul className="cine-ul">{['3 sessions / εβδομάδα', 'Small group (max 3)', 'Personal coaching', 'Ταχύτερα αποτελέσματα'].map(f => <li key={f}><Star size={14} color="#4FD1C5" />{f}</li>)}</ul>
              <Link href="/register?plan=lumos-3x" className="cine-btnp" style={{ justifyContent: 'center' }}>Επίλεξε <ArrowRight size={16} /></Link>
            </div>
            <div className="cine-pcard reveal-scale">
              <p className="cine-pname">THRV Premium</p>
              <div style={{ marginBottom: '22px' }}><span className="cine-price">Custom</span></div>
              <ul className="cine-ul">{['Εξατομικευμένο πρόγραμμα', 'Ευέλικτες ώρες', 'Προτεραιότητα κράτησης'].map(f => <li key={f}><Star size={14} color="#4FD1C5" />{f}</li>)}</ul>
              <a href="mailto:nick7back@hotmail.com" className="cine-btno">Επικοινωνία</a>
            </div>
          </div>
        </div>
      </section>

      {/* ONLINE */}
      <section id="online" className="cine-blk">
        <div style={{ maxWidth: '1040px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <p style={{ color: '#8FF0E4', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', fontSize: '0.8rem', marginBottom: '12px' }}>◈ Online Coaching</p>
            <h2 className="cine-h2 reveal">Προπονήσου online, όπου κι αν είσαι</h2>
            <p className="cine-subh reveal">Η ίδια εξατομικευμένη προσέγγιση, με διαφορετικό επίπεδο υποστήριξης.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '24px' }}>
            <div className="cine-pcard pop reveal-scale">
              <div className="cine-topbar" />
              <div className="cine-badge">ΔΗΜΟΦΙΛΕΣ</div>
              <p className="cine-pname">Μηνιαίο Coaching</p>
              <div style={{ marginBottom: '22px' }}><span className="cine-price">€70</span><span className="cine-per">/μήνα</span></div>
              <ul className="cine-ul">{['Ασκήσεις, βάρη & σετ με αναλυτικές οδηγίες', 'Βιβλιοθήκη βίντεο ασκήσεων', 'Εβδομαδιαίο check-in (WhatsApp ή video)', 'Εβδομαδιαίες προσαρμογές πλάνου', 'Πρόσβαση στην εφαρμογή THRV'].map(f => <li key={f} style={{ alignItems: 'flex-start' }}><Star size={14} color="#4FD1C5" style={{ flexShrink: 0, marginTop: '4px' }} />{f}</li>)}</ul>
              <a href="https://buy.stripe.com/dRmcN4h1x8We4dl7ED0oM00" className="cine-btnp" style={{ justifyContent: 'center' }}>Ξεκίνα τώρα <ArrowRight size={16} /></a>
            </div>
            <div className="cine-pcard reveal-scale">
              <p className="cine-pname">1:1 Full Coaching</p>
              <div style={{ marginBottom: '6px' }}><span className="cine-price">€999</span><span className="cine-per">/ 16 εβδομάδες</span></div>
              <p style={{ color: '#666', fontSize: '0.82rem', marginBottom: '18px' }}>Κατόπιν αίτησης. Περιορισμένες θέσεις.</p>
              <ul className="cine-ul">{['Πλήρως εξατομικευμένο πλάνο προπόνησης & διατροφής', 'Καθημερινή επικοινωνία στο WhatsApp', 'Εβδομαδιαία προσωπική 1:1 κλήση', 'Πρόσβαση στην εφαρμογή THRV', 'Καθοδήγηση σε mindset & συνήθειες', 'Εγγύηση αποτελέσματος'].map(f => <li key={f} style={{ alignItems: 'flex-start' }}><Star size={14} color="#4FD1C5" style={{ flexShrink: 0, marginTop: '4px' }} />{f}</li>)}</ul>
              <a href="https://buy.stripe.com/cNicN4dPldcu1194sr0oM01" className="cine-btno">Κάνε αίτηση</a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cine-blk" style={{ textAlign: 'center' }}>
        <div className="reveal" style={{ maxWidth: '640px', margin: '0 auto' }}>
          <h2 className="cine-h2">Έτοιμος να ξεκινήσεις;</h2>
          <p className="cine-subh" style={{ marginBottom: '36px' }}>Οι θέσεις είναι περιορισμένες. Κάθε slot έχει max 3 άτομα.</p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/register" className="cine-btnp mag" style={{ padding: '18px 48px', fontSize: '1.1rem' }}>Κλείσε τη Θέση σου <ArrowRight size={20} /></Link>
            <Link href="/interest" className="cine-btng" style={{ padding: '18px 40px', fontSize: '1.1rem' }}>Κλείσε Γνωριμία</Link>
          </div>
        </div>
      </section>

      <footer className="cine-footer">
        <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <Image src="/logo.png" alt="THRV" width={120} height={30} style={{ objectFit: 'contain', height: '30px', width: 'auto' }} />
          <a href="https://instagram.com/n_gianno_" target="_blank" rel="noopener" style={{ color: '#4FD1C5', fontWeight: 700, fontSize: '0.9rem', letterSpacing: '0.04em' }}>@n_gianno_</a>
          <p style={{ color: '#8A857B', fontSize: '0.85rem', margin: 0 }}>© {new Date().getFullYear()} THRV. Όλα τα δικαιώματα διατηρούνται.</p>
        </div>
      </footer>
    </div>
  )
}
