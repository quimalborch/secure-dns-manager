import { NextResponse } from 'next/server'
import prisma from '../../../../lib/prisma'
import { getVault, seal, unseal } from "@/lib/vault"

export async function POST(req: Request) {
  const vault = await getVault()

  if (!vault) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id, value } = await req.json()

  try {
    const existingRecord = await prisma.dnsRecord.findUnique({
      where: { id, userId: vault.id }
    })

    if (!existingRecord) {
      return NextResponse.json({ error: 'DNS record not found' }, { status: 404 })
    }

    const decryptedDns = unseal(existingRecord.dns, vault, "dns")
    const decryptedToken = unseal(existingRecord.token, vault, "token")

    // Call anondns.net API to update the DNS
    const response = await fetch(`https://anondns.net/api/set/${decryptedDns}.anondns.net/${decryptedToken}/a/${value}`)
    
    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to update DNS with anondns.net' }, { status: 500 })
    }

    const anonDnsData = await response.json()

    if (anonDnsData.code !== 0) {
      return NextResponse.json({ error: 'anondns.net API returned an error' }, { status: 500 })
    }

    const encryptedValue = seal(value, vault, "value")

    // Update the local record
    await prisma.dnsRecord.update({
      where: { id, userId: vault.id },
      data: { value: encryptedValue }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to update DNS record:', error)
    return NextResponse.json({ error: 'Failed to update DNS record' }, { status: 500 })
  }
}

