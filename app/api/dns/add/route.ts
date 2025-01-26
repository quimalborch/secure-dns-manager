import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import prisma from "../../../../lib/prisma"
import { encrypt } from "../../../../lib/crypto"

export async function POST(req: Request) {
  const cookieStore = cookies()
  const authCookie = cookieStore.get("auth")

  if (!authCookie) {
    return NextResponse.json({ error: "Unauthorized", redirect: "/" }, { status: 401 })
  }

  const userId = authCookie.value

  try {
    const { dns, value } = await req.json()

    // Call anondns.net API to register the DNS
    const response = await fetch(`https://anondns.net/api/register/${dns}.anondns.net/a/${value}`)
    const anonDnsData = await response.json()

    if (!response.ok || anonDnsData.code !== 0) {
      console.error("AnonDNS API error:", anonDnsData)
      return NextResponse.json(
        {
          error: anonDnsData.data || "Failed to register DNS with anondns.net. Please check your DNS and value.",
        },
        { status: 400 },
      )
    }

    const encryptedDns = encrypt(dns, userId)
    const encryptedValue = encrypt(value, userId)
    const encryptedToken = encrypt(anonDnsData.token, userId)

    try {
      await prisma.dnsRecord.create({
        data: {
          userId: userId,
          dns: encryptedDns,
          value: encryptedValue,
          token: encryptedToken,
        },
      })

      return NextResponse.json({ success: true })
    } catch (error) {
      console.error("Failed to create DNS record:", error)
      return NextResponse.json(
        {
          error: "Failed to save DNS record to database",
        },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("Error in DNS add route:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}

