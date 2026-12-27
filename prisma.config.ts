import { defineConfig } from "prisma/config"

try {
  process.loadEnvFile()
} catch {
  // No .env file: the variables come from the environment.
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Migrations need a direct connection; the app uses POSTGRES_PRISMA_URL.
  datasource: { url: process.env.POSTGRES_URL_NON_POOLING ?? "" },
})
