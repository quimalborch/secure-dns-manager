import { NextResponse } from "next/server"
import { migrateLegacyRecords } from "@/lib/migrate-legacy"
import { deriveSecret, openVault, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/vault"

export async function POST(req: Request) {
  const { password } = await req.json()

  if (typeof password !== "string" || !password) {
    return NextResponse.json({ error: "Password required" }, { status: 400 })
  }

  try {
    const secret = await deriveSecret(password)
    await migrateLegacyRecords(password, openVault(secret))

    const response = NextResponse.json({ success: true })
    response.cookies.set(SESSION_COOKIE, secret.toString("base64url"), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: SESSION_SECONDS,
      path: "/",
    })
    return response
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Could not open the vault" }, { status: 500 })
  }
}
