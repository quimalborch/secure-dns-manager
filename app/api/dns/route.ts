import { NextResponse } from 'next/server'
import prisma from '../../../lib/prisma'
import { getDictionary } from "@/lib/i18n/server"
import { getVault, unseal } from "@/lib/vault"

export async function GET(req: Request) {
  const vault = await getVault()
  const { errors } = await getDictionary()

  if (!vault) {
    return NextResponse.json({ error: errors.unauthorized, redirect: '/' }, { status: 401 })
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
    return NextResponse.json({ error: errors.load }, { status: 500 })
  }
}

