import Link from 'next/link'

const NavLink = ({ href, label, active }: { href: string; label: string; active?: boolean }) => (
  <Link href={href} style={{ color: active ? '#D4A843' : '#888888', textDecoration: 'none', fontSize: '0.875rem', fontWeight: active ? 600 : 400 }}>{label}</Link>
)

function ResultCard() {
  return (
    <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'20px',padding:'16px'}}>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px',marginBottom:'14px'}}>
        <div style={{aspectRatio:'3 / 4',borderRadius:'12px',background:'linear-gradient(135deg,#151515,#111)',border:'1px solid #2A2A2A',display:'flex',alignItems:'center',justifyContent:'center',color:'#555',fontSize:'0.8rem'}}>ΠΡΙΝ</div>
        <div style={{aspectRatio:'3 / 4',borderRadius:'12px',background:'linear-gradient(135deg,#151515,#111)',border:'1px solid #2A2A2A',display:'flex',alignItems:'center',justifyContent:'center',color:'#555',fontSize:'0.8rem'}}>ΜΕΤΑ</div>
      </div>
      <p style={{color:'#D4A843',fontWeight:700,margin:'0 0 2px'}}>[Όνομα πελάτη]</p>
      <p style={{color:'#888888',fontSize:'0.9rem',margin:0}}>[σύντομο αποτέλεσμα]</p>
    </div>
  )
}

function Testimonial() {
  return (
    <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'20px',padding:'28px'}}>
      <div style={{color:'#D4A843',marginBottom:'10px'}}>★★★★★</div>
      <p style={{lineHeight:1.7,marginBottom:'16px'}}>«[Το σχόλιο του πελάτη μπαίνει εδώ]»</p>
      <p style={{color:'#D4A843',fontWeight:700,margin:0}}>— [Όνομα πελάτη]</p>
    </div>
  )
}

export default function ResultsPage() {
  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',color:'#F5F5F5',fontFamily:'-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif'}}>
      <nav style={{position:'sticky',top:0,zIndex:50,background:'rgba(10,10,10,0.85)',backdropFilter:'blur(12px)',borderBottom:'1px solid #2A2A2A'}}>
        <div style={{maxWidth:'1200px',margin:'0 auto',padding:'0 24px',height:'64px',display:'flex',alignItems:'center',justifyContent:'space-between',gap:'16px'}}>
          <Link href="/" style={{color:'#D4A843',fontWeight:'bold',fontSize:'1.15rem',letterSpacing:'0.1em',textDecoration:'none'}}>LUMOS GYM</Link>
          <div style={{display:'flex',alignItems:'center',gap:'22px',flexWrap:'wrap'}}>
            <NavLink href="/" label="Αρχική" />
            <NavLink href="/coach" label="Ο Coach" />
            <NavLink href="/results" label="Τα Αποτελέσματά μας" active />
            <NavLink href="/contact" label="Επικοινωνία" />
          </div>
          <Link href="/register" style={{background:'#D4A843',color:'#0A0A0A',fontWeight:'600',padding:'8px 18px',borderRadius:'12px',textDecoration:'none',fontSize:'0.85rem',whiteSpace:'nowrap'}}>Ξεκίνα</Link>
        </div>
      </nav>

      <section style={{maxWidth:'1100px',margin:'0 auto',padding:'64px 24px'}}>
        <div style={{textAlign:'center',marginBottom:'40px'}}>
          <h1 style={{fontSize:'2.4rem',fontWeight:'900',marginBottom:'10px'}}>Τα Αποτελέσματά μας</h1>
          <p style={{color:'#888888'}}>Αληθινοί άνθρωποι, αληθινή πρόοδος</p>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))',gap:'20px'}}>
          <ResultCard /><ResultCard /><ResultCard />
        </div>
      </section>

      <section style={{background:'#111',padding:'64px 24px'}}>
        <div style={{maxWidth:'1100px',margin:'0 auto'}}>
          <div style={{textAlign:'center',marginBottom:'40px'}}>
            <h2 style={{fontSize:'2rem',fontWeight:'800'}}>Τι λένε τα μέλη</h2>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:'20px'}}>
            <Testimonial /><Testimonial /><Testimonial />
          </div>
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
