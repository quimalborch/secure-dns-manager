import { NextResponse } from 'next/server'
import { hashPassword } from '../../../lib/crypto'

export async function POST(req: Request) {
  const { password } = await req.json()
  const hashedPassword = hashPassword(password)

  // Always allow login, regardless of whether the user has existing records
  const response = NextResponse.json({ success: true })
  response.cookies.set('userId', hashedPassword, { httpOnly: true })

  return response
}

