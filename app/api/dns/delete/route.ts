import { NextResponse } from 'next/server'
import prisma from '../../../../lib/prisma'
import { hashPassword } from '../../../../lib/crypto'

export async function POST(req: Request) {
  const { id, password } = await req.json()
  const hashedPassword = hashPassword(password)

  await prisma.dnsRecord.delete({
    where: { id, userId: hashedPassword }
  })

  return NextResponse.json({ success: true })
}

