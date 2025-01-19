import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import prisma from '../../../../lib/prisma'

export async function POST(req: Request) {
  const cookieStore = cookies()
  const authCookie = cookieStore.get('auth')

  if (!authCookie) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const hashedPassword = authCookie.value

  const { id } = await req.json()

  try {
    await prisma.dnsRecord.delete({
      where: { id, userId: hashedPassword }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete DNS record:', error)
    return NextResponse.json({ error: 'Failed to delete DNS record' }, { status: 500 })
  }
}

