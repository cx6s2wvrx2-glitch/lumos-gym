import Link from 'next/link'

const faqs = [
  ['Είναι για αρχάριους;', 'Ναι. Κάθε πρόγραμμα προσαρμόζεται στο επίπεδό σου, από μηδέν μέχρι προχωρημένο.'],
  ['Τι χρειάζομαι για να ξεκινήσω;', 'Άνετα ρούχα και ένα μπουκάλι νερό. Όλα τα υπόλοιπα υπάρχουν στον χώρο.'],
  ['Πόσα άτομα έχει κάθε ώρα;', 'Μέγιστο 3. Έτσι παίρνεις σχεδόν προσωπική καθοδήγηση.'],
  ['Πώς πληρώνω;', 'Με κάρτα online (εφάπαξ κάθε μήνα, χωρίς αυτόματη χρέωση) ή με μετρητά.'],
  ['Μπορώ να αλλάξω ώρα;', 'Ναι, κλείνεις τις σταθερές σου ώρες για τον μήνα και μπορείς να ζητήσεις αλλαγή.'],
]

const NavLink = ({ href, label, active }: { href: string; label: string; active?: boolean }) => (
  <Link href={href} style={{ color: active ? '#D4A843' : '#888888', textDecoration: 'none', fontSize: '0.875rem', fontWeight: active ? 600 : 400 }}>{label}</Link>
)

export default function ContactPage() {
  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',color:'#F5F5F5',fontFamily:'-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif'}}>
      <nav style={{position:'sticky',top:0,zIndex:50,background:'rgba(10,10,10,0.85)',backdropFilter:'blur(12px)',borderBottom:'1px solid #2A2A2A'}}>
        <div style={{maxWidth:'1200px',margin:'0 auto',padding:'0 24px',height:'64px',display:'flex',alignItems:'center',justifyContent:'space-between',gap:'16px'}}>
          <Link href="/" style={{color:'#D4A843',fontWeight:'bold',fontSize:'1.15rem',letterSpacing:'0.1em',textDecoration:'none'}}>LUMOS GYM</Link>
          <div style={{display:'flex',alignItems:'center',gap:'22px',flexWrap:'wrap'}}>
            <NavLink href="/" label="Αρχική" />
            <NavLink href="/coach" label="Ο Coach" />
            <NavLink href="/results" label="Τα Αποτελέσματά μας" />
            <NavLink href="/contact" label="Επικοινωνία" active />
          </div>
          <Link href="/register" style={{background:'#D4A843',color:'#0A0A0A',fontWeight:'600',padding:'8px 18px',borderRadius:'12px',textDecoration:'none',fontSize:'0.85rem',whiteSpace:'nowrap'}}>Ξεκίνα</Link>
        </div>
      </nav>

      <section style={{maxWidth:'760px',margin:'0 auto',padding:'64px 24px'}}>
        <div style={{textAlign:'center',marginBottom:'36px'}}>
          <h1 style={{fontSize:'2.6rem',fontWeight:'900'}}>Επικοινωνία</h1>
        </div>

        <div style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'20px',padding:'32px',textAlign:'center',marginBottom:'44px'}}>
          <p style={{lineHeight:2.4,fontSize:'1.05rem',margin:'0 0 18px'}}>
            📍 <b>Ηλιούπολη, Αθήνα</b><br />
            🕗 Δευτέρα–Παρασκευή · πρωί &amp; απόγευμα<br />
            📷 <span style={{color:'#D4A843'}}>@lumos_gym</span>
          </p>
          <a href="https://instagram.com/lumos_gym" target="_blank" rel="noopener noreferrer" style={{background:'#D4A843',color:'#0A0A0A',fontWeight:'700',padding:'14px 28px',borderRadius:'12px',textDecoration:'none',display:'inline-block'}}>Στείλε μήνυμα στο Instagram</a>
        </div>

        <div style={{textAlign:'center',marginBottom:'28px'}}>
          <h2 style={{fontSize:'2rem',fontWeight:'800'}}>Συχνές ερωτήσεις</h2>
        </div>
        {faqs.map(([q, a]) => (
          <div key={q} style={{background:'#1C1C1C',border:'1px solid #2A2A2A',borderRadius:'16px',padding:'20px 24px',marginBottom:'12px'}}>
            <p style={{color:'#D4A843',fontWeight:700,margin:'0 0 8px'}}>{q}</p>
            <p style={{color:'#888888',lineHeight:1.6,margin:0}}>{a}</p>
          </div>
        ))}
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
