export const runtime = "nodejs";
import { NextRequest, NextResponse } from 'next/server'
import { sendRequestReceivedEmail } from '@/lib/emails'

export async function POST(request: NextRequest) {
  try {
    const { email, name, requestType } = await request.json()
    await sendRequestReceivedEmail(email, name, requestType)
    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
