import { NextResponse } from 'next/server'
import prisma from '../../../../lib/prisma'
import { getUser } from '../../../../lib/auth'

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const user = await getUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { ip } = await req.json()
  const domain = await prisma.domain.findUnique({ where: { id: params.id } })

  if (!domain || domain.userId !== user.id) {
    return NextResponse.json({ error: 'Domain not found' }, { status: 404 })
  }

  const response = await fetch(`https://anondns.net/api/set/${domain.name}.anondns.net/${domain.token}/a/${ip}`)
  if (!response.ok) {
    return NextResponse.json({ error: 'Failed to update domain' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const user = await getUser(req)
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const domain = await prisma.domain.findUnique({ where: { id: params.id } })

  if (!domain || domain.userId !== user.id) {
    return NextResponse.json({ error: 'Domain not found' }, { status: 404 })
  }

  await prisma.domain.delete({ where: { id: params.id } })

  return NextResponse.json({ success: true })
}

