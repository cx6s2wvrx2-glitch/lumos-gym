import Link from 'next/link'

export default function CoachPage() {
  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',color:'#F5F5F5',fontFamily:'-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif'}}>
      <nav style={{position:'sticky',top:0,zIndex:50,background:'rgba(10,10,10,0.85)',backdropFilter:'blur(12px)',borderBottom:'1px solid #2A2A2A'}}>
        <div style={{maxWidth:'1200px',margin:'0 auto',padding:'0 24px',height:'64px',display:'flex',alignItems:'center',justifyContent:'space-between',gap:'16px'}}>
          <Link href="/" style={{color:'#D4A843',fontWeight:'bold',fontSize:'1.15rem',letterSpacing:'0.1em',textDecoration:'none'}}>LUMOS GYM</Link>
          <div style={{display:'flex',alignItems:'center',gap:'22px',flexWrap:'wrap'}}>
            <Link href="/" style={{color:'#888888',textDecoration:'none',fontSize:'0.875rem'}}>Αρχική</Link>
            <Link href="/coach" style={{color:'#D4A843',textDecoration:'none',fontSize:'0.875rem',fontWeight:'600'}}>Ο Coach</Link>
            <Link href="/results" style={{color:'#888888',textDecoration:'none',fontSize:'0.875rem'}}>Τα Αποτελέσματά μας</Link>
            <Link href="/contact" style={{color:'#888888',textDecoration:'none',fontSize:'0.875rem'}}>Επικοινωνία</Link>
          </div>
          <Link href="/register" style={{background:'#D4A843',color:'#0A0A0A',fontWeight:'600',padding:'8px 18px',borderRadius:'12px',textDecoration:'none',fontSize:'0.85rem',whiteSpace:'nowrap'}}>Ξεκίνα</Link>
        </div>
      </nav>

      <section style={{maxWidth:'1100px',margin:'0 auto',padding:'72px 24px'}}>
        <div style={{display:'grid',gridTemplateColumns:'0.85fr 1.15fr',gap:'44px',alignItems:'center'}}>
          <div style={{borderRadius:'20px',aspectRatio:'3 / 4',background:'linear-gradient(135deg,#1C1C1C,#141414)',border:'1px solid #2A2A2A',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <span style={{color:'#D4A843',fontWeight:'bold',letterSpacing:'0.3em',opacity:0.55}}>LUMOS</span>
          </div>
          <div>
            <p style={{color:'#D4A843',fontWeight:'600',letterSpacing:'0.1em',marginBottom:'8px'}}>Ο COACH ΣΟΥ</p>
            <h1 style={{fontSize:'2.6rem',fontWeight:'900',marginBottom:'6px'}}>Νίκος</h1>
            <p style={{color:'#888888',marginBottom:'22px'}}>Head Coach · LUMOS GYM</p>
            <p style={{lineHeight:1.9,marginBottom:'18px'}}>Πτυχιούχος ΣΕΦΑΑ και πρώην κολυμβητής εθνικού επιπέδου. Δεν κάνω γενικές προπονήσεις για τους πολλούς — δουλεύω με μικρά groups ώστε ο καθένας να παίρνει προσοχή, σωστή τεχνική και πραγματική πρόοδο.</p>
            <p style={{lineHeight:1.9,marginBottom:'26px',color:'#888888'}}>Η φιλοσοφία μου είναι απλή: εκτέλεση, συνέπεια, αποτελέσματα. Χωρίς μαγικά, χωρίς υποσχέσεις που δεν κρατάω. Δουλειά και σταθερότητα.</p>
            <div style={{display:'flex',gap:'10px',flexWrap:'wrap'}}>
              <span style={{border:'1px solid #2A2A2A',borderRadius:'10px',padding:'10px 16px',fontSize:'0.9rem'}}>Πτυχίο ΣΕΦΑΑ</span>
              <span style={{border:'1px solid #2A2A2A',borderRadius:'10px',padding:'10px 16px',fontSize:'0.9rem'}}>Κολυμβητής εθνικού επιπέδου</span>
              <span style={{border:'1px solid #2A2A2A',borderRadius:'10px',padding:'10px 16px',fontSize:'0.9rem'}}>Small group ειδίκευση</span>
            </div>
          </div>
        </div>
      </section>

      <section style={{background:'#111',padding:'64px 24px',textAlign:'center'}}>
        <div style={{maxWidth:'640px',margin:'0 auto'}}>
          <h2 style={{fontSize:'2rem',fontWeight:'800',marginBottom:'14px'}}>Θέλεις να δουλέψουμε μαζί;</h2>
          <p style={{color:'#888888',marginBottom:'28px'}}>Δες τα αποτελέσματα των μελών μας.</p>
          <Link href="/results" style={{background:'#D4A843',color:'#0A0A0A',fontWeight:'700',padding:'16px 34px',borderRadius:'12px',textDecoration:'none'}}>Τα Αποτελέσματά μας →</Link>
        </div>
      </section>

      <footer style={{borderTop:'1px solid #2A2A2A',padding:'28px 24px'}}>
        <div style={{maxWidth:'1200px',margin:'0 auto',display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:'12px',alignItems:'center'}}>
          <span style={{color:'#D4A843',fontWeight:'bold',letterSpacing:'0.12em'}}>LUMOS GYM</span>
          <span style={{color:'#888888',fontSize:'0.85rem'}}>© 2026 LUMOS GYM · @lumos_gym · Ηλιούπολη, Αθήνα</span>
        </div>
      </footer>
    </div>
  )
}
