import "server-only"
import prisma from "./prisma"
import { decrypt, hashPassword } from "./crypto"
import { seal, type Vault } from "./vault"

/**
 * Records used to be encrypted with sha256(password), and that same hash was
 * stored next to them as userId. Re-encrypt them the first time their owner
 * comes back, which also removes the old hash from the database.
 */
export async function migrateLegacyRecords(password: string, vault: Vault) {
  const legacyId = hashPassword(password)
  const records = await prisma.dnsRecord.findMany({ where: { userId: legacyId } })

  const updates = records.flatMap((record) => {
    try {
      return prisma.dnsRecord.updateMany({
        where: { id: record.id, userId: legacyId },
        data: {
          userId: vault.id,
          dns: seal(decrypt(record.dns, legacyId), vault, "dns"),
          value: seal(decrypt(record.value, legacyId), vault, "value"),
          token: seal(decrypt(record.token, legacyId), vault, "token"),
        },
      })
    } catch (error) {
      // Leave it exactly as it was: overwriting it would lose it for good.
      console.error(`Could not migrate record ${record.id}`)
      return []
    }
  })

  if (updates.length) await prisma.$transaction(updates)
}
