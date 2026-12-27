import { NextResponse } from "next/server"
import { getVault } from "@/lib/vault"

export async function GET() {
  const authenticated = (await getVault()) !== null
  return NextResponse.json({ authenticated }, { status: authenticated ? 200 : 401 })
}
