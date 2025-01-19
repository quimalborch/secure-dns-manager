import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import prisma from '../../../../lib/prisma'
import { encrypt } from '../../../../lib/crypto'

export async function POST(req: Request) {
  const cookieStore = cookies()
  const authCookie = cookieStore.get('auth')

  if (!authCookie) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const hashedPassword = authCookie.value

  const { dns, value } = await req.json()

  // Call anondns.net API to register the DNS
  const response = await fetch(`https://anondns.net/api/register/${dns}.anondns.net/a/${value}`)
  
  if (!response.ok) {
    return NextResponse.json({ error: 'Failed to register DNS with anondns.net' }, { status: 500 })
  }

  const anonDnsData = await response.json()

  if (anonDnsData.code !== 0) {
    return NextResponse.json({ error: 'anondns.net API returned an error' }, { status: 500 })
  }

  const encryptedDns = encrypt(dns, hashedPassword)
  const encryptedValue = encrypt(value, hashedPassword)
  const encryptedToken = encrypt(anonDnsData.token, hashedPassword)

  try {
    await prisma.dnsRecord.create({
      data: {
        userId: hashedPassword,
        dns: encryptedDns,
        value: encryptedValue,
        token: encryptedToken
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to create DNS record:', error)
    return NextResponse.json({ error: 'Failed to create DNS record' }, { status: 500 })
  }
}

