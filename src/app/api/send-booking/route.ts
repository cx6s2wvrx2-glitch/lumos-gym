export const runtime = "nodejs";
import { NextRequest, NextResponse } from 'next/server'
import { sendBookingConfirmationEmail } from '@/lib/emails'

export async function POST(request: NextRequest) {
  try {
    const { email, name, slots } = await request.json()
    await sendBookingConfirmationEmail(email, name, slots)
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
