import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import prisma from '../../../lib/prisma'
import { decrypt } from '../../../lib/crypto'

export async function GET(req: Request) {
  const cookieStore = cookies()
  const authCookie = cookieStore.get('auth')

  if (!authCookie) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const hashedPassword = authCookie.value

  try {
    const records = await prisma.dnsRecord.findMany({
      where: { userId: hashedPassword }
    })

    const decryptedRecords = records.map(record => ({
      id: record.id,
      dns: decrypt(record.dns, hashedPassword),
      value: decrypt(record.value, hashedPassword),
      token: decrypt(record.token, hashedPassword)
    }))

    return NextResponse.json(decryptedRecords)
  } catch (error) {
    console.error('Failed to fetch DNS records:', error)
    return NextResponse.json({ error: 'Failed to fetch DNS records' }, { status: 500 })
  }
}

