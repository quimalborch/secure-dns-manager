import { NextResponse } from 'next/server'
import prisma from '../../../../lib/prisma'
import { encrypt, decrypt } from '../../../../lib/crypto'

export async function POST(req: Request) {
  const { name, ip, password } = await req.json()

  const encryptedData = await prisma.encryptedData.findFirst()

  if (!encryptedData) {
    return NextResponse.json({ error: 'No domains found' }, { status: 404 })
  }

  try {
    const decryptedData = decrypt(encryptedData.data, password)
    const domains = JSON.parse(decryptedData)

    const domain = domains.find((d: any) => d.name === name)
    if (!domain) {
      return NextResponse.json({ error: 'Domain not found' }, { status: 404 })
    }

    const response = await fetch(`https://anondns.net/api/set/${name}.anondns.net/${domain.token}/a/${ip}`)
    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to update domain' }, { status: 500 })
    }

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

