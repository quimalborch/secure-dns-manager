import { NextResponse } from 'next/server'
import prisma from '../../../lib/prisma'
import { decrypt, hashPassword } from '../../../lib/crypto'

export async function POST(req: Request) {
  const { password } = await req.json()
  const hashedPassword = hashPassword(password)

  try {
    const records = await prisma.dnsRecord.findMany({
      where: { userId: hashedPassword }
    })

    const decryptedRecords = records.map(record => ({
      id: record.id,
      dns: decrypt(record.dns, password),
      value: decrypt(record.value, password),
      token: decrypt(record.token, password)
    }))

    return NextResponse.json(decryptedRecords)
  } catch (error) {
    console.error('Failed to fetch DNS records:', error)
    return NextResponse.json({ error: 'Failed to fetch DNS records' }, { status: 500 })
  }
}

