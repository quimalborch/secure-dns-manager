import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "./generated/prisma/client"

function connectionString() {
  const value = process.env.POSTGRES_PRISMA_URL
  if (!value) return value
  const url = new URL(value)
  // Read sslmode the way Postgres does ("require" encrypts without checking the
  // certificate authority), as Prisma did before it used the pg driver.
  if (url.searchParams.has("sslmode")) url.searchParams.set("uselibpqcompat", "true")
  return url.toString()
}

const createClient = () => new PrismaClient({ adapter: new PrismaPg({ connectionString: connectionString() }) })

const globalForPrisma = globalThis as unknown as { prisma?: ReturnType<typeof createClient> }

const prisma = globalForPrisma.prisma ?? createClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma

export default prisma
