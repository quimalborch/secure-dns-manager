import { NextResponse } from 'next/server'
import prisma from '../../../../lib/prisma'
import { encrypt, decrypt } from '../../../../lib/crypto'

export async function POST(req: Request) {
  const { name, password } = await req.json()

  const encryptedData = await prisma.encryptedData.findFirst()

  if (!encryptedData) {
    return NextResponse.json({ error: 'No domains found' }, { status: 404 })
  }

  try {
    const decryptedData = decrypt(encryptedData.data, password)
    let domains = JSON.parse(decryptedData)

    domains = domains.filter((d: any) => d.name !== name)

    const newEncryptedData = encrypt(JSON.stringify(domains), password)

    await prisma.encryptedData.update({
      where: { id: encryptedData.id },
      data: { data: newEncryptedData },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
  }
}

