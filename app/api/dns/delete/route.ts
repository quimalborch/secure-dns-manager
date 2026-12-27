import { NextResponse } from 'next/server'
import prisma from '../../../../lib/prisma'
import { getVault } from '@/lib/vault'

export async function POST(req: Request) {
  const vault = await getVault()

  if (!vault) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await req.json()

  try {
    await prisma.dnsRecord.delete({
      where: { id, userId: vault.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete DNS record:', error)
    return NextResponse.json({ error: 'Failed to delete DNS record' }, { status: 500 })
  }
}

