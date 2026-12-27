import { NextResponse } from 'next/server'
import prisma from '../../../lib/prisma'
import { getVault, unseal } from "@/lib/vault"

export async function GET(req: Request) {
  const vault = await getVault()

  if (!vault) {
    return NextResponse.json({ error: 'Unauthorized', redirect: '/' }, { status: 401 })
  }

  try {
    const records = await prisma.dnsRecord.findMany({
      where: { userId: vault.id }
    })

    const decryptedRecords = records.map(record => {
      try {
        return {
          id: record.id,
          dns: unseal(record.dns, vault, "dns"),
          value: unseal(record.value, vault, "value"),
          token: unseal(record.token, vault, "token")
        }
      } catch (error) {
        console.error(`Failed to decrypt record ${record.id}:`, error)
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

