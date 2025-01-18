import { NextRequest } from 'next/server'
import jwt from 'jsonwebtoken'
import prisma from './prisma'

export async function getUser(req: NextRequest) {
  const token = req.cookies.get('token')?.value

  if (!token) {
    return null
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string }
    return await prisma.user.findUnique({ where: { id: decoded.userId } })
  } catch (error) {
    return null
  }
}

