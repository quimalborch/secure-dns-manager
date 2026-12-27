import { NextResponse } from "next/server"
import prisma from "../../../../lib/prisma"
import { getDictionary } from "@/lib/i18n/server"
import { getVault, seal } from "@/lib/vault"

export async function POST(req: Request) {
  const vault = await getVault()
  const { errors } = await getDictionary()

  if (!vault) {
    return NextResponse.json({ error: errors.unauthorized, redirect: "/" }, { status: 401 })
  }

  try {
    const { dns, value } = await req.json()

    // Call anondns.net API to register the DNS
    const response = await fetch(`https://anondns.net/api/register/${dns}.anondns.net/a/${value}`)
    const anonDnsData = await response.json()

    if (!response.ok || anonDnsData.code !== 0) {
      console.error("AnonDNS API error:", anonDnsData)
      return NextResponse.json(
        {
          error: anonDnsData.data || errors.register,
        },
        { status: 400 },
      )
    }

    const encryptedDns = seal(dns, vault, "dns")
    const encryptedValue = seal(value, vault, "value")
    const encryptedToken = seal(anonDnsData.token, vault, "token")

    try {
      const record = await prisma.dnsRecord.create({
        data: {
          userId: vault.id,
          dns: encryptedDns,
          value: encryptedValue,
          token: encryptedToken,
        },
      })

      return NextResponse.json({ success: true, id: record.id })
    } catch (error) {
      console.error("Failed to create DNS record:", error)
      return NextResponse.json(
        {
          error: errors.save,
        },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("Error in DNS add route:", error)
    return NextResponse.json(
      {
        error: errors.add,
      },
      { status: 500 },
    )
  }
}

