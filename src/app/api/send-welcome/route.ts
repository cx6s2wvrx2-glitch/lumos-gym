export const runtime = "nodejs";
import { NextRequest, NextResponse } from 'next/server'
import { sendWelcomeEmail } from '@/lib/emails'

export async function POST(request: NextRequest) {
  try {
    const { email, name } = await request.json()
    await sendWelcomeEmail(email, name)
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
