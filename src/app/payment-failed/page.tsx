import Link from 'next/link'
import { XCircle, ArrowRight } from 'lucide-react'

export default function PaymentFailedPage() {
  return (
    <div style={{minHeight:'100vh',background:'#0A0A0A',display:'flex',alignItems:'center',justifyContent:'center',padding:'24px'}}>
      <div style={{textAlign:'center',maxWidth:'480px'}}>
        <div style={{color:'#EF4444',marginBottom:'24px',display:'flex',justifyContent:'center'}}>
          <XCircle size={80} />
        </div>
        <h1 style={{fontSize:'2rem',fontWeight:'bold',color:'#F5F5F5',marginBottom:'12px'}}>Η πληρωμή απέτυχε</h1>
        <p style={{color:'#888888',marginBottom:'32px'}}>Κάτι πήγε στραβά με την πληρωμή σου. Δοκίμασε ξανά.</p>
        <Link href="/membership" style={{background:'#4FD1C5',color:'#0A0A0A',fontWeight:'600',padding:'14px 32px',borderRadius:'12px',textDecoration:'none',display:'inline-flex',alignItems:'center',gap:'8px'}}>
          Δοκίμασε ξανά <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  )
}
export const dynamic = 'force-dynamic'
