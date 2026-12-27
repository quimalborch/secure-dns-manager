import { NextResponse } from 'next/server'
import prisma from '../../../../lib/prisma'
import { getDictionary } from "@/lib/i18n/server"
import { getVault } from '@/lib/vault'

export async function POST(req: Request) {
  const vault = await getVault()
  const { errors } = await getDictionary()

  if (!vault) {
    return NextResponse.json({ error: errors.unauthorized }, { status: 401 })
  }

  const { id } = await req.json()

  try {
    await prisma.dnsRecord.delete({
      where: { id, userId: vault.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete DNS record:', error)
    return NextResponse.json({ error: errors.delete }, { status: 500 })
  }
}

