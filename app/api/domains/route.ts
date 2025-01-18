import { NextResponse } from 'next/server'
import prisma from '../../../lib/prisma'
import { decrypt } from '../../../lib/crypto'

export async function POST(req: Request) {
  const { password } = await req.json()

  const encryptedData = await prisma.encryptedData.findFirst()

  if (!encryptedData) {
    return NextResponse.json([])
  }

  try {
    const decryptedData = decrypt(encryptedData.data, password)
    const domains = JSON.parse(decryptedData)
    return NextResponse.json(domains)
  } catch (error) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
  }
}

