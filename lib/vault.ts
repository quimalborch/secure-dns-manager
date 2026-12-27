import "server-only"
import { createCipheriv, createDecipheriv, hkdfSync, randomBytes, scrypt } from "crypto"
import { cookies } from "next/headers"

/**
 * How a vault stays closed if the database leaks:
 *
 *   password --scrypt--> secret --HKDF--> id   (stored, finds the records)
 *                               \-HKDF--> key  (never stored, reads them)
 *
 * The id says nothing about the key. The secret lives only in the person's
 * session cookie, so stored records can't be read without the password.
 *
 * Changing any constant below makes existing records unreachable.
 */
const SCRYPT_SALT = "secure-dns-manager/vault/v2"
const SCRYPT_COST = { N: 2 ** 16, r: 8, p: 2, maxmem: 128 * 1024 * 1024 }
const SECRET_BYTES = 32
const IV_BYTES = 12
const TAG_BYTES = 16
const VERSION = "v2"

export const SESSION_COOKIE = "vault"
export const SESSION_SECONDS = 15 * 60

export type Field = "dns" | "value" | "token"

export interface Vault {
  id: string
  key: Buffer
}

export function deriveSecret(password: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize("NFC"), SCRYPT_SALT, SECRET_BYTES, SCRYPT_COST, (error, secret) =>
      error ? reject(error) : resolve(secret),
    )
  })
}

export function openVault(secret: Buffer): Vault {
  const derive = (purpose: string) => Buffer.from(hkdfSync("sha256", secret, "", purpose, 32))
  return { id: derive("vault id").toString("hex"), key: derive("record key") }
}

/** The vault of the current session, or null if there isn't a valid one. */
export async function getVault(): Promise<Vault | null> {
  const cookie = (await cookies()).get(SESSION_COOKIE)?.value
  if (!cookie) return null
  const secret = Buffer.from(cookie, "base64url")
  return secret.length === SECRET_BYTES ? openVault(secret) : null
}

/** Binds a ciphertext to its vault and column, so it can't be moved to another. */
const context = (vault: Vault, field: Field) => Buffer.from(`${VERSION}:${vault.id}:${field}`)

export function seal(text: string, vault: Vault, field: Field): string {
  const iv = randomBytes(IV_BYTES)
  const cipher = createCipheriv("aes-256-gcm", vault.key, iv, { authTagLength: TAG_BYTES })
  cipher.setAAD(context(vault, field))
  const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final()])
  return [VERSION, iv.toString("hex"), cipher.getAuthTag().toString("hex"), data.toString("hex")].join(":")
}

export function unseal(sealed: string, vault: Vault, field: Field): string {
  const [version, iv, tag, data] = sealed.split(":")
  if (version !== VERSION || data === undefined) throw new Error("Unknown record format")
  const decipher = createDecipheriv("aes-256-gcm", vault.key, Buffer.from(iv, "hex"), { authTagLength: TAG_BYTES })
  decipher.setAAD(context(vault, field))
  decipher.setAuthTag(Buffer.from(tag, "hex"))
  return Buffer.concat([decipher.update(Buffer.from(data, "hex")), decipher.final()]).toString("utf8")
}
