import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import prisma from '../../../../lib/prisma'
import { encrypt, decrypt } from '../../../../lib/crypto'

export async function POST(req: Request) {
  const cookieStore = cookies()
  const authCookie = cookieStore.get('auth')

  if (!authCookie) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = authCookie.value

  const { id, value } = await req.json()

  try {
    const existingRecord = await prisma.dnsRecord.findUnique({
      where: { id, userId: userId }
    })

    if (!existingRecord) {
      return NextResponse.json({ error: 'DNS record not found' }, { status: 404 })
    }

    const decryptedDns = decrypt(existingRecord.dns, userId)
    const decryptedToken = decrypt(existingRecord.token, userId)

    // Call anondns.net API to update the DNS
    const response = await fetch(`https://anondns.net/api/set/${decryptedDns}.anondns.net/${decryptedToken}/a/${value}`)
    
    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to update DNS with anondns.net' }, { status: 500 })
    }

    const anonDnsData = await response.json()

    if (anonDnsData.code !== 0) {
      return NextResponse.json({ error: 'anondns.net API returned an error' }, { status: 500 })
    }

    const encryptedValue = encrypt(value, userId)

    // Update the local record
    await prisma.dnsRecord.update({
      where: { id, userId: userId },
      data: { value: encryptedValue }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to update DNS record:', error)
    return NextResponse.json({ error: 'Failed to update DNS record' }, { status: 500 })
  }
}

