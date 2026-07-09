import Link from 'next/link'

export default function CoachPage() {
  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',color:'#F5F5F5',fontFamily:'-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif'}}>
      <nav style={{position:'sticky',top:0,zIndex:50,background:'rgba(10,10,10,0.85)',backdropFilter:'blur(12px)',borderBottom:'1px solid #2A2A2A'}}>
        <div className="lm-nav">
          <Link href="/" style={{color:'#D4A843',fontWeight:'bold',fontSize:'1.15rem',letterSpacing:'0.1em',textDecoration:'none'}}>LUMOS GYM</Link>
          <div className="lm-navlinks">
            <Link href="/" style={{color:'#888888',textDecoration:'none',fontSize:'0.875rem'}}>Αρχική</Link>
            <Link href="/coach" style={{color:'#D4A843',textDecoration:'none',fontSize:'0.875rem',fontWeight:'600'}}>Ο Coach</Link>
            <Link href="/results" style={{color:'#888888',textDecoration:'none',fontSize:'0.875rem'}}>Τα Αποτελέσματά μας</Link>
            <Link href="/contact" style={{color:'#888888',textDecoration:'none',fontSize:'0.875rem'}}>Επικοινωνία</Link>
          </div>
          <Link href="/register" style={{background:'#D4A843',color:'#0A0A0A',fontWeight:'600',padding:'8px 18px',borderRadius:'12px',textDecoration:'none',fontSize:'0.85rem',whiteSpace:'nowrap'}}>Ξεκίνα</Link>
        </div>
      </nav>

      <section style={{maxWidth:'1100px',margin:'0 auto',padding:'72px 24px'}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:'44px',alignItems:'center'}}>
          <div style={{borderRadius:'20px',aspectRatio:'3 / 4',overflow:'hidden',border:'1px solid #2A2A2A',background:'#111'}}>
            <img src="/coach.jpg" alt="Νίκος — Head Coach" style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'center'}} />
          </div>
          <div>
            <p style={{color:'#D4A843',fontWeight:'600',letterSpacing:'0.1em',marginBottom:'8px'}}>Ο COACH ΣΟΥ</p>
            <h1 style={{fontSize:'2.6rem',fontWeight:'900',marginBottom:'6px'}}>Νίκος Γιαννόπουλος</h1>
            <p style={{color:'#888888',marginBottom:'22px'}}>Head Coach · LUMOS GYM</p>
            <p style={{lineHeight:1.9,marginBottom:'18px'}}>Αθλητισμός από μικρή ηλικία, με σπουδές στο ΤΕΦΑΑ Κομοτηνής, προπονητής και ενεργός αθλητής κολύμβησης. Μια διαδρομή που έδειξε ξεκάθαρα ένα πράγμα: η πραγματική αλλαγή δεν έρχεται από κάτι μαγικό, αλλά από σωστή δουλειά και συνέπεια στον χρόνο.</p>
            <p style={{lineHeight:1.9,marginBottom:'18px'}}>Στο LUMOS δεν υπάρχει γεμάτο γυμναστήριο όπου κάνουν όλοι το ίδιο. Οι προπονήσεις γίνονται σε μικρές ομάδες των 2-3 ατόμων, ώστε να υπάρχει προσοχή στον καθένα ξεχωριστά και πρόγραμμα προσαρμοσμένο σε αυτό που πραγματικά χρειάζεσαι.</p>
            <p style={{lineHeight:1.9,marginBottom:'26px',color:'#888888'}}>Χωρίς υπερβολικές υποσχέσεις. Καθαρή μέθοδος, προσοχή στη λεπτομέρεια και στήριξη για να μείνεις συνεπής. Και τα αποτελέσματα μιλάνε από μόνα τους.</p>
            <div style={{display:'flex',gap:'10px',flexWrap:'wrap'}}>
              <span style={{border:'1px solid #2A2A2A',borderRadius:'10px',padding:'10px 16px',fontSize:'0.9rem'}}>Πτυχίο ΤΕΦΑΑ Κομοτηνής</span>
              <span style={{border:'1px solid #2A2A2A',borderRadius:'10px',padding:'10px 16px',fontSize:'0.9rem'}}>Προπονητής & αθλητής κολύμβησης</span>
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
