import { NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function GET(req: Request) {
  const cookieStore = cookies()
  const authCookie = cookieStore.get("auth")

  if (authCookie) {
    return NextResponse.json({ authenticated: true })
  } else {
    return NextResponse.json({ authenticated: false }, { status: 401 })
  }
}

