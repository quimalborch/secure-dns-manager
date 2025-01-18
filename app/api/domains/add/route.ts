import { NextResponse } from 'next/server'
import prisma from '../../../../lib/prisma'
import { encrypt, decrypt } from '../../../../lib/crypto'

export async function POST(req: Request) {
  const { name, password } = await req.json()

  const response = await fetch(`https://anondns.net/api/register/${name}.anondns.net/a/1.1.1.1`)
  if (!response.ok) {
    return NextResponse.json({ error: 'Failed to register domain' }, { status: 500 })
  }

  const { token } = await response.json()

  const encryptedData = await prisma.encryptedData.findFirst()

  let domains = []
  if (encryptedData) {
    try {
      const decryptedData = decrypt(encryptedData.data, password)
      domains = JSON.parse(decryptedData)
    } catch (error) {
      return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
    }
  }

  domains.push({ name, token })

  const newEncryptedData = encrypt(JSON.stringify(domains), password)

  await prisma.encryptedData.upsert({
    where: { id: encryptedData?.id || 'default' },
    update: { data: newEncryptedData },
    create: { id: 'default', data: newEncryptedData },
  })

  return NextResponse.json({ success: true })
}

