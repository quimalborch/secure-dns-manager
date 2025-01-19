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

  const userId = authCookie.value // This is the hashed password, which we use as userId

  try {
    const records = await prisma.dnsRecord.findMany({
      where: { userId: userId }
    })

    console.log(`Found ${records.length} records for user ${userId}`);

    const decryptedRecords = records.map(record => {
      try {
        return {
          id: record.id,
          dns: decrypt(record.dns, userId),
          value: decrypt(record.value, userId),
          token: decrypt(record.token, userId)
        }
      } catch (error) {
        console.error(`Failed to decrypt record ${record.id}:`, error);
        return {
          id: record.id,
          dns: 'Decryption failed',
          value: 'Decryption failed',
          token: 'Decryption failed'
        }
      }
    })

    return NextResponse.json(decryptedRecords)
  } catch (error) {
    console.error('Failed to fetch DNS records:', error)
    return NextResponse.json({ error: 'Failed to fetch DNS records' }, { status: 500 })
  }
}

