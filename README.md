<div align="center">

<img src="app/icon.svg" width="88" alt="">

# Secure DNS Manager

**DNS, kept quiet.** Create [anondns.net](https://anondns.net/) names, point them at any IPv4 address and store them encrypted.

[![License: MIT](docs/badges/license.svg)](LICENSE)
![Next.js 16](docs/badges/nextjs.svg)
![TypeScript](docs/badges/typescript.svg)
![PostgreSQL](docs/badges/postgresql.svg)

[**Use it now**](https://dns.quimalborch.com/) · [Self-host it](#self-hosting) · [How it stays private](#how-it-stays-private)

<a href="https://dns.quimalborch.com/"><img src="docs/images/home.webp" alt="Home page: the title “DNS, kept quiet” over a blue sky, with a single password field"></a>

</div>

## Two ways to use it

| | Hosted | Self-hosted |
| --- | --- | --- |
| **Best for** | Quick personal use | Full control over your data |
| **Setup** | None. Open [dns.quimalborch.com](https://dns.quimalborch.com/) and type a password | Node.js, PostgreSQL and [a few commands](#self-hosting) |
| **Where records live** | In the hosted database, encrypted | In your own database, encrypted |

It's the same app either way, and anyone is free to host their own.

## Features

- **One password, one vault.** No email, username or sign-up. A new password opens a new vault.
- **Encrypted records.** Names, addresses and tokens are encrypted with AES-256-GCM before they reach the database.
- **Everything in one place.** Create names, change where they point and remove them from your vault.
- **Closes on its own.** Sessions end 15 minutes after you open them.
- **24 languages.** Catalan, Spanish, English, Basque, Galician, French, German, Japanese and more. It follows your browser until you pick a language.

## Take a look

### Your names, at a glance

Add a name, give it an address and it's registered with anondns.net.

![Dashboard listing four sample names with their IPv4 addresses, and a form to add another](docs/images/dashboard.webp)

### Point a name somewhere else

The app keeps the token anondns.net needs for changes, so all you type is the new address.

![Dialog for editing the address of home-server.anondns.net](docs/images/edit.webp)

### Know what deleting does

Deleting removes a name from your vault. It stays registered at anondns.net, and the app tells you so first.

![Dialog explaining that a deleted name stays registered at anondns.net](docs/images/delete.webp)

### See what the database sees

Move the lens on the home page to compare a stored record with the readable one.

![Rows of encrypted text with a glass lens revealing two readable names](docs/images/encryption.webp)

### In your language

![Home page in Spanish with the language menu open](docs/images/languages.webp)

## Self-hosting

You need:

- **Node.js** 20.19 or later, 22.12 or later, or 24
- **PostgreSQL**, local or managed
- **HTTPS**, if you open the app from anywhere other than `localhost`

### 1. Get the code

```bash
git clone https://github.com/quimalborch/secure-dns-manager.git
cd secure-dns-manager
npm ci
```

### 2. Connect a database

Create a `.env` file in the project root:

```dotenv
POSTGRES_PRISMA_URL="postgresql://user:password@localhost:5432/secure_dns"
POSTGRES_URL_NON_POOLING="postgresql://user:password@localhost:5432/secure_dns"
```

| Variable | Used for |
| --- | --- |
| `POSTGRES_PRISMA_URL` | The app's connection. It can go through a connection pooler. |
| `POSTGRES_URL_NON_POOLING` | Migrations, which need a direct connection. |

Without a pooler, use the same URL for both. Then create the tables:

```bash
npx prisma migrate deploy
```

### 3. Start it

```bash
npm run build
npm start
```

Open [localhost:3000](http://localhost:3000) and type a password to create your first vault. For another port, run `npm start -- -p 8080`.

> [!IMPORTANT]
> In production the session cookie is only sent over HTTPS. Put the app behind a reverse proxy with a certificate, or you won't be able to stay logged in from other devices.

### Updating

```bash
git pull
npm ci
npx prisma migrate deploy
npm run build
```

Then restart the app.

## How it stays private

```mermaid
flowchart LR
    P[Password] -->|scrypt| S[Secret]
    S -->|HKDF| I[Vault ID]
    S -->|HKDF| K[Record key]
    I -->|finds records| D[(PostgreSQL)]
    K -->|encrypts and decrypts| D
```

- The database stores the vault ID and the encrypted records, never the password or the key.
- The secret stays in an HTTP-only session cookie in your browser.
- Each encrypted value is tied to its vault and column, so it can't be moved to another one unnoticed.

The code is in [`lib/vault.ts`](lib/vault.ts).

**What to keep in mind**

- **Choose a long, unique password.** It's the only thing protecting a vault, and anyone who types the same one opens the same vault.
- **It can't be recovered.** If you lose the password, you lose access to those records.
- **Encryption happens on the server.** Whoever runs an instance could, in principle, see passwords as they arrive. If that matters to you, host your own.
- **DNS is public.** Encryption protects your list of names, not the names themselves: anyone who knows one can look up its address.
- **There's no built-in rate limiting.** If your instance is open to the internet, add it in your reverse proxy.

## Development

```bash
npm run dev        # development server on localhost:3000
npm run typecheck  # check types
```

| Path | What's there |
| --- | --- |
| `app/` | Pages and API routes |
| `components/` | Interface, including the glass and sky effects |
| `lib/vault.ts` | Key derivation and encryption |
| `lib/i18n/` | Languages and translations |
| `prisma/` | Database schema and migrations |

Built with [Next.js](https://nextjs.org/), [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), [Radix UI](https://www.radix-ui.com/) and [Prisma](https://www.prisma.io/).

**Adding a language:** list it in `lib/i18n/config.ts`, copy `lib/i18n/en.ts`, translate it, register it in `lib/i18n/dictionaries.ts` and draw its flag in `components/flag.tsx`.

Found a bug or have an idea? [Open an issue](https://github.com/quimalborch/secure-dns-manager/issues) or send a pull request.

## Credits

This project wouldn't be possible without [anondns.net](https://anondns.net/), which registers and serves the names.

Made by [Quim Alborch](https://quimalborch.com). Released under the [MIT License](LICENSE).
