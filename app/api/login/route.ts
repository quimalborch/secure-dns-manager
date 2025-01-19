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
    maxAge: 15 * 60 // 15 minutes in seconds
    //maxAge: 30 // 30 seconds
  })

  return response
}

