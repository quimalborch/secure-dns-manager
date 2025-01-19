import { NextResponse } from 'next/server'
import { hashPassword } from '../../../lib/crypto'

export async function POST(req: Request) {
  const { password } = await req.json()
  const hashedPassword = hashPassword(password)

  const response = NextResponse.json({ success: true })
  response.cookies.set('auth', hashedPassword, { 
    httpOnly: true, 
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 // 1 week
  })

  return response
}

