'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Users, Clock, Shield, Star } from 'lucide-react'

export default function LandingPage() {
  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if(e.isIntersecting) e.target.classList.add('visible'); });
    }, {threshold:0.15});
    document.querySelectorAll('.reveal,.reveal-scale').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A'}}>
      <nav style={{position:'fixed',top:0,left:0,right:0,zIndex:50,background:'rgba(10,10,10,0.8)',backdropFilter:'blur(12px)',borderBottom:'1px solid #2A2A2A'}}>
        <div className="lm-nav">
          <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
            <Image src="/logo.png" alt="THRV" width={150} height={38} style={{objectFit:'contain',height:'38px',width:'auto'}} />
          </div>
          <div className="lm-navlinks">
            <Link href="/" style={{color:'#4FD1C5',textDecoration:'none',fontSize:'0.875rem',fontWeight:'600'}}>Αρχική</Link>
            <Link href="/coach" style={{color:'#888888',textDecoration:'none',fontSize:'0.875rem'}}>Ο Coach</Link>
            <Link href="/results" style={{color:'#888888',textDecoration:'none',fontSize:'0.875rem'}}>Τα Αποτελέσματά μας</Link>
            <a href="/#online" style={{color:'#888888',textDecoration:'none',fontSize:'0.875rem'}}>Online Coaching</a>
            <Link href="/contact" style={{color:'#888888',textDecoration:'none',fontSize:'0.875rem'}}>Επικοινωνία</Link>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
            <Link href="/login" style={{color:'#888888',textDecoration:'none',padding:'8px 16px',borderRadius:'8px',fontSize:'0.875rem'}}>Σύνδεση</Link>
            <Link href="/register" style={{background:'#4FD1C5',color:'#0A0A0A',fontWeight:'600',padding:'8px 20px',borderRadius:'12px',textDecoration:'none',fontSize:'0.875rem'}}>Ξεκίνα τώρα</Link>
          </div>
        </div>
      </nav>

      <section className="lm-hero" style={{position:'relative',display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden'}}>
        <div style={{position:'absolute',inset:0,zIndex:0}}>
          <video autoPlay muted loop playsInline style={{width:'100%',height:'100%',objectFit:'cover',position:'absolute',top:0,left:0}}>
            <source src="/gym-bg.mp4" type="video/mp4" />
          </video>
          <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.65)'}} />
        </div>

        <div style={{position:'relative',zIndex:10,textAlign:'center',padding:'0 24px',maxWidth:'900px',margin:'0 auto'}}>
          <div style={{display:'inline-flex',alignItems:'center',gap:'8px',background:'rgba(212,168,67,0.1)',border:'1px solid rgba(212,168,67,0.3)',borderRadius:'999px',padding:'8px 20px',marginBottom:'32px'}}>
            <div style={{width:'8px',height:'8px',background:'#4FD1C5',borderRadius:'50%',animation:'pulse 2s infinite'}} />
            <span style={{color:'#4FD1C5',fontSize:'0.875rem',fontWeight:'500'}}>Small Group Personal Training · Αθήνα</span>
          </div>

          <h1 style={{fontSize:'clamp(2.5rem,6vw,5rem)',fontWeight:'900',color:'#F5F5F5',lineHeight:'1.1',marginBottom:'24px'}}>
            Προπόνηση που φέρνει<br />
            <span style={{background:'linear-gradient(135deg,#4FD1C5,#8FF0E4)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>
              αποτελέσματα και αλλάζει ζωές
            </span>
          </h1>

          <p style={{color:'rgba(255,255,255,0.7)',fontSize:'1.125rem',maxWidth:'600px',margin:'0 auto 40px',lineHeight:'1.7'}}>
            Μικρά groups 2–3 ατόμων, σταθερές εβδομαδιαίες ώρες, προσωπική καθοδήγηση.
          </p>

          <div style={{display:'flex',gap:'16px',justifyContent:'center',flexWrap:'wrap'}}>
            <Link href="/register" style={{background:'#4FD1C5',color:'#0A0A0A',fontWeight:'700',padding:'16px 36px',borderRadius:'12px',textDecoration:'none',fontSize:'1rem',display:'inline-flex',alignItems:'center',gap:'8px'}}>
              Γίνε Μέλος <ArrowRight size={20} />
            </Link>
            <Link href="#pricing" style={{background:'transparent',color:'#F5F5F5',fontWeight:'600',padding:'16px 36px',borderRadius:'12px',textDecoration:'none',fontSize:'1rem',border:'1px solid rgba(255,255,255,0.3)'}}>
              Δες τα Πακέτα
            </Link>
          </div>
        </div>

        <div style={{position:'absolute',bottom:'32px',left:'50%',transform:'translateX(-50%)',zIndex:10,animation:'bounce 2s infinite'}}>
          <div style={{width:'2px',height:'40px',background:'linear-gradient(to bottom,#4FD1C5,transparent)',margin:'0 auto'}} />
        </div>
      </section>

      <section style={{padding:'80px 24px',background:'#0A0A0A',borderTop:'1px solid #1A1A1A'}}>
        <div style={{maxWidth:'1000px',margin:'0 auto',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:'32px'}}>
          {[
            {value:'2–3',label:'Άτομα ανά group'},
            {value:'6',label:'Ημέρες την εβδομάδα'},
            {value:'100%',label:'Προσωπική καθοδήγηση'},
          ].map(stat => (
            <div key={stat.label} className={`reveal d${[stat.label].indexOf(stat.label)+1}`} style={{textAlign:'center'}}>
              <div style={{fontSize:'3rem',fontWeight:'900',color:'#4FD1C5',marginBottom:'8px'}}>{stat.value}</div>
              <div style={{color:'#888888'}}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{padding:'80px 24px'}}>
        <div style={{maxWidth:'1000px',margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:'48px'}}>
            <h2 style={{fontSize:'2.5rem',fontWeight:'800',color:'#F5F5F5',marginBottom:'12px'}}>Πώς λειτουργεί</h2>
            <p style={{color:'#888888',fontSize:'1.125rem'}}>Τρία βήματα για να ξεκινήσεις</p>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:'24px'}}>
            {[
              {step:'01',icon:<Users size={28} />,title:'Εγγραφή & Πακέτο',desc:'Δήλωσε τα στοιχεία σου και διάλεξε το membership που σου ταιριάζει.'},
              {step:'02',icon:<Shield size={28} />,title:'Πληρωμή Online',desc:'Ασφαλής πληρωμή μέσω Stripe. Εφάπαξ κάθε μήνα, χωρίς αυτόματη χρέωση.'},
              {step:'03',icon:<Clock size={28} />,title:'Κλείσε τις Ώρες σου',desc:'Διάλεξε τις ώρες σου για όλο τον μήνα. Πρωινές και απογευματινές.'},
            ].map(item => (
              <div key={item.step} className='reveal-scale' style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'20px',padding:'32px',position:'relative',overflow:'hidden'}}>
                <div style={{position:'absolute',top:'16px',right:'16px',fontSize:'4rem',fontWeight:'900',color:'#2A2A2A'}}>{item.step}</div>
                <div style={{color:'#4FD1C5',marginBottom:'16px'}}>{item.icon}</div>
                <h3 style={{color:'#F5F5F5',fontWeight:'700',fontSize:'1.25rem',marginBottom:'12px'}}>{item.title}</h3>
                <p style={{color:'#888888',lineHeight:'1.6',margin:0}}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{padding:'80px 24px',background:'#0A0A0A'}}>
        <div style={{maxWidth:'1100px',margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:'40px'}}>
            <p style={{color:'#4FD1C5',fontWeight:'700',letterSpacing:'0.18em',textTransform:'uppercase',fontSize:'0.8rem',marginBottom:'12px'}}>Ο χώρος μας</p>
            <h2 style={{fontSize:'2.5rem',fontWeight:'800',color:'#F5F5F5'}}>Εκεί που γίνεται η δουλειά</h2>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:'16px'}}>
            {['/gym-1.jpg','/gym-2.jpg','/gym-3.jpg'].map(src => (
              <div key={src} className='reveal-scale' style={{position:'relative',borderRadius:'16px',overflow:'hidden',aspectRatio:'3/4',border:'1px solid #2A2A2A'}}>
                <img src={src} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" style={{padding:'80px 24px',background:'#111111'}}>
        <div style={{maxWidth:'1000px',margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:'48px'}}>
            <h2 style={{fontSize:'2.5rem',fontWeight:'800',color:'#F5F5F5',marginBottom:'12px'}}>Πακέτα Συνδρομής</h2>
            <p style={{color:'#888888',fontSize:'1.125rem'}}>Σταθερές ώρες — σοβαρά αποτελέσματα</p>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:'24px'}}>
            <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'20px',padding:'32px',display:'flex',flexDirection:'column'}}>
              <p style={{color:'#4FD1C5',fontWeight:'600',letterSpacing:'0.1em',marginBottom:'8px'}}>THRV 1x</p>
              <div style={{marginBottom:'24px'}}><span style={{fontSize:'3rem',fontWeight:'900',color:'#F5F5F5'}}>€50</span><span style={{color:'#888888'}}>/μήνα</span></div>
              <ul style={{listStyle:'none',padding:0,margin:'0 0 32px',flex:1}}>
                {['1 session / εβδομάδα','Small group (max 3)','Personal coaching'].map(f => <li key={f} style={{display:'flex',alignItems:'center',gap:'8px',color:'#888888',marginBottom:'8px'}}><Star size={14} color="#4FD1C5" />{f}</li>)}
              </ul>
              <Link href="/register?plan=lumos-1x" style={{textAlign:'center',border:'1px solid #4FD1C5',color:'#4FD1C5',padding:'12px',borderRadius:'12px',textDecoration:'none',fontWeight:'600'}}>Επίλεξε</Link>
            </div>
            <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'20px',padding:'32px',display:'flex',flexDirection:'column'}}>
              <p style={{color:'#4FD1C5',fontWeight:'600',letterSpacing:'0.1em',marginBottom:'8px'}}>THRV 2x</p>
              <div style={{marginBottom:'24px'}}><span style={{fontSize:'3rem',fontWeight:'900',color:'#F5F5F5'}}>€85</span><span style={{color:'#888888'}}>/μήνα</span></div>
              <ul style={{listStyle:'none',padding:0,margin:'0 0 32px',flex:1}}>
                {['2 sessions / εβδομάδα','Small group (max 3)','Personal coaching'].map(f => <li key={f} style={{display:'flex',alignItems:'center',gap:'8px',color:'#888888',marginBottom:'8px'}}><Star size={14} color="#4FD1C5" />{f}</li>)}
              </ul>
              <Link href="/register?plan=lumos-2x" style={{textAlign:'center',border:'1px solid #4FD1C5',color:'#4FD1C5',padding:'12px',borderRadius:'12px',textDecoration:'none',fontWeight:'600'}}>Επίλεξε</Link>
            </div>
            <div style={{background:'linear-gradient(135deg,#1C1C1C,#222)',border:'2px solid #4FD1C5',borderRadius:'20px',padding:'32px',display:'flex',flexDirection:'column',position:'relative',overflow:'hidden'}}>
              <div style={{position:'absolute',top:0,left:0,right:0,height:'4px',background:'linear-gradient(90deg,#4FD1C5,#8FF0E4)'}} />
              <div style={{position:'absolute',top:'16px',right:'16px',background:'#4FD1C5',color:'#0A0A0A',fontSize:'0.75rem',fontWeight:'700',padding:'4px 12px',borderRadius:'999px'}}>ΔΗΜΟΦΙΛΕΣ</div>
              <p style={{color:'#4FD1C5',fontWeight:'600',letterSpacing:'0.1em',marginBottom:'8px'}}>THRV 3x</p>
              <div style={{marginBottom:'24px'}}><span style={{fontSize:'3rem',fontWeight:'900',color:'#F5F5F5'}}>€120</span><span style={{color:'#888888'}}>/μήνα</span></div>
              <ul style={{listStyle:'none',padding:0,margin:'0 0 32px',flex:1}}>
                {['3 sessions / εβδομάδα','Small group (max 3)','Personal coaching','Ταχύτερα αποτελέσματα'].map(f => <li key={f} style={{display:'flex',alignItems:'center',gap:'8px',color:'#888888',marginBottom:'8px'}}><Star size={14} color="#4FD1C5" />{f}</li>)}
              </ul>
              <Link href="/register?plan=lumos-3x" style={{textAlign:'center',background:'#4FD1C5',color:'#0A0A0A',padding:'12px',borderRadius:'12px',textDecoration:'none',fontWeight:'700',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px'}}>Επίλεξε <ArrowRight size={16} /></Link>
            </div>
            <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'20px',padding:'32px',display:'flex',flexDirection:'column'}}>
              <p style={{color:'#4FD1C5',fontWeight:'600',letterSpacing:'0.1em',marginBottom:'8px'}}>THRV Premium</p>
              <div style={{marginBottom:'24px'}}><span style={{fontSize:'3rem',fontWeight:'900',color:'#F5F5F5'}}>Custom</span></div>
              <ul style={{listStyle:'none',padding:0,margin:'0 0 32px',flex:1}}>
                {['Εξατομικευμένο πρόγραμμα','Ευέλικτες ώρες','Προτεραιότητα κράτησης'].map(f => <li key={f} style={{display:'flex',alignItems:'center',gap:'8px',color:'#888888',marginBottom:'8px'}}><Star size={14} color="#4FD1C5" />{f}</li>)}
              </ul>
              <a href="mailto:nick7back@hotmail.com" style={{textAlign:'center',border:'1px solid #2A2A2A',color:'#F5F5F5',padding:'12px',borderRadius:'12px',textDecoration:'none',fontWeight:'600',display:'block'}}>Επικοινωνία</a>
            </div>
          </div>
        </div>
      </section>

      <section id="online" style={{padding:'80px 24px',background:'#0A0A0A'}}>
        <div style={{maxWidth:'820px',margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:'48px'}}>
            <p style={{color:'#4FD1C5',fontWeight:'700',letterSpacing:'0.18em',textTransform:'uppercase',fontSize:'0.8rem',marginBottom:'12px'}}>Online Coaching</p>
            <h2 style={{fontSize:'2.5rem',fontWeight:'800',color:'#F5F5F5',marginBottom:'12px'}}>Προπονήσου online, όπου κι αν είσαι</h2>
            <p style={{color:'#888888',fontSize:'1.125rem'}}>Η ίδια εξατομικευμένη προσέγγιση, με διαφορετικό επίπεδο υποστήριξης.</p>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:'24px'}}>
            <div style={{background:'linear-gradient(135deg,#1C1C1C,#222)',border:'2px solid #4FD1C5',borderRadius:'20px',padding:'32px',display:'flex',flexDirection:'column',position:'relative',overflow:'hidden'}}>
              <div style={{position:'absolute',top:0,left:0,right:0,height:'4px',background:'linear-gradient(90deg,#4FD1C5,#8FF0E4)'}} />
              <div style={{position:'absolute',top:'16px',right:'16px',background:'#4FD1C5',color:'#0A0A0A',fontSize:'0.75rem',fontWeight:'700',padding:'4px 12px',borderRadius:'999px'}}>ΔΗΜΟΦΙΛΕΣ</div>
              <p style={{color:'#4FD1C5',fontWeight:'600',letterSpacing:'0.1em',marginBottom:'8px'}}>ΜΗΝΙΑΙΟ COACHING</p>
              <div style={{marginBottom:'24px'}}><span style={{fontSize:'3rem',fontWeight:'900',color:'#F5F5F5'}}>€70</span><span style={{color:'#888888'}}>/μήνα</span></div>
              <ul style={{listStyle:'none',padding:0,margin:'0 0 32px',flex:1}}>
                {['Ασκήσεις, βάρη & σετ με αναλυτικές οδηγίες','Βιβλιοθήκη βίντεο ασκήσεων','Εβδομαδιαίο check-in (WhatsApp ή video)','Εβδομαδιαίες προσαρμογές πλάνου','Πρόσβαση στην εφαρμογή THRV'].map(f => <li key={f} style={{display:'flex',alignItems:'flex-start',gap:'8px',color:'#888888',marginBottom:'10px'}}><Star size={14} color="#4FD1C5" style={{flexShrink:0,marginTop:'4px'}} />{f}</li>)}
              </ul>
              <a href="https://buy.stripe.com/dRmcN4h1x8We4dl7ED0oM00" style={{textAlign:'center',background:'#4FD1C5',color:'#0A0A0A',padding:'12px',borderRadius:'12px',textDecoration:'none',fontWeight:'700',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px'}}>Ξεκίνα τώρα <ArrowRight size={16} /></a>
            </div>
            <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'20px',padding:'32px',display:'flex',flexDirection:'column'}}>
              <p style={{color:'#4FD1C5',fontWeight:'600',letterSpacing:'0.1em',marginBottom:'8px'}}>1:1 FULL COACHING</p>
              <div style={{marginBottom:'6px'}}><span style={{fontSize:'3rem',fontWeight:'900',color:'#F5F5F5'}}>€999</span><span style={{color:'#888888'}}>/ 16 εβδομάδες</span></div>
              <p style={{color:'#666',fontSize:'0.82rem',marginBottom:'18px'}}>Κατόπιν αίτησης. Περιορισμένες θέσεις.</p>
              <ul style={{listStyle:'none',padding:0,margin:'0 0 32px',flex:1}}>
                {['Πλήρως εξατομικευμένο πλάνο προπόνησης & διατροφής','Καθημερινή επικοινωνία στο WhatsApp','Εβδομαδιαία προσωπική 1:1 κλήση','Πρόσβαση στην εφαρμογή THRV','Καθοδήγηση σε mindset & συνήθειες','Εγγύηση αποτελέσματος'].map(f => <li key={f} style={{display:'flex',alignItems:'flex-start',gap:'8px',color:'#888888',marginBottom:'10px'}}><Star size={14} color="#4FD1C5" style={{flexShrink:0,marginTop:'4px'}} />{f}</li>)}
              </ul>
              <a href="https://buy.stripe.com/cNicN4dPldcu1194sr0oM01" style={{textAlign:'center',border:'1px solid #4FD1C5',color:'#4FD1C5',padding:'12px',borderRadius:'12px',textDecoration:'none',fontWeight:'600',display:'block'}}>Κάνε αίτηση</a>
            </div>
          </div>
        </div>
      </section>

      <section style={{padding:'80px 24px',textAlign:'center'}}>
        <div style={{maxWidth:'600px',margin:'0 auto'}}>
          <h2 style={{fontSize:'2.5rem',fontWeight:'800',color:'#F5F5F5',marginBottom:'16px'}}>Έτοιμος να ξεκινήσεις;</h2>
          <p style={{color:'#888888',marginBottom:'40px',fontSize:'1.125rem'}}>Οι θέσεις είναι περιορισμένες. Κάθε slot έχει max 3 άτομα.</p>
          <Link href="/register" style={{background:'#4FD1C5',color:'#0A0A0A',fontWeight:'700',padding:'18px 48px',borderRadius:'12px',textDecoration:'none',fontSize:'1.125rem',display:'inline-flex',alignItems:'center',gap:'8px'}}>Κλείσε τη Θέση σου <ArrowRight size={20} /></Link>
        </div>
      </section>

      <footer style={{borderTop:'1px solid #2A2A2A',padding:'32px 24px'}}>
        <div style={{maxWidth:'1200px',margin:'0 auto',display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:'16px'}}>
          <div style={{display:'flex',alignItems:'center',gap:'12px'}}><Image src="/logo.png" alt="THRV" width={120} height={30} style={{objectFit:'contain',height:'30px',width:'auto'}} /></div>
          <p style={{color:'#888888',fontSize:'0.875rem',margin:0}}>© {new Date().getFullYear()} THRV. Όλα τα δικαιώματα διατηρούνται.</p>
        </div>
      </footer>
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes bounce { 0%,100%{transform:translateX(-50%) translateY(0)} 50%{transform:translateX(-50%) translateY(-10px)} }
        .reveal { opacity:0; transition: all 0.9s cubic-bezier(0.16,1,0.3,1); transform: translateY(60px); }
        .reveal.visible { opacity:1; transform: translateY(0); }
        .reveal-scale { opacity:0; transition: all 0.9s cubic-bezier(0.16,1,0.3,1); transform: scale(0.85); }
        .reveal-scale.visible { opacity:1; transform: scale(1); }
        .d1 { transition-delay: 0.1s; } .d2 { transition-delay: 0.2s; } .d3 { transition-delay: 0.3s; }
      `}</style>
    </div>
  )
}