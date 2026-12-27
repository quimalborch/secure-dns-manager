import { CipherLens } from "@/components/cipher-lens"
import { Glass } from "@/components/glass"
import { LoginForm } from "@/components/login-form"
import { SiteHeader } from "@/components/site-header"
import { Sky } from "@/components/sky"

const REPOSITORY = "https://github.com/quimalborch/secure-dns-manager"

const FACTS = [
  {
    title: "Encrypted before it's saved",
    body: "Names, addresses and tokens are encrypted with AES-256 before they reach the database.",
  },
  {
    title: "No account to create",
    body: "There's no email and no username. The password you type is what opens your vault.",
  },
  {
    title: "Closes on its own",
    body: "Your session ends 15 minutes after you open it, even if you forget to log out.",
  },
]

export default function Home() {
  return (
    <>
      <main className="p-2 sm:p-4">
        <section className="relative flex min-h-[min(46rem,calc(100svh-4rem))] flex-col overflow-hidden rounded-[2.25rem] sm:rounded-[3.5rem]">
          <Sky />
          <SiteHeader>
            <Glass className="rounded-full" bezel={14} strength={24}>
              <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" className="btn">
                GitHub
              </a>
            </Glass>
          </SiteHeader>
          <div className="relative m-auto w-full px-4 pb-20 pt-14 sm:px-8">
            <h1 className="display text-center text-[clamp(3.5rem,10vw,8rem)]">DNS, kept quiet</h1>
            <p className="mx-auto mb-10 mt-6 max-w-136 text-balance text-center text-lg leading-snug text-foreground/80 sm:text-2xl sm:leading-snug">
              Create anondns.net names, point them anywhere and store them encrypted.
            </p>
            <LoginForm />
          </div>
        </section>

        <section className="mx-auto max-w-300 px-2 pt-24 sm:px-6 sm:pt-36">
          <h2 className="display mx-auto mb-12 max-w-200 text-center text-[clamp(2.5rem,6vw,4.75rem)] sm:mb-16">
            What gets stored, and what you see
          </h2>
          <CipherLens />
          <dl className="grid gap-10 px-3 py-20 sm:grid-cols-3 sm:gap-12 sm:px-12 sm:py-24">
            {FACTS.map(({ title, body }) => (
              <div key={title}>
                <dt className="text-lg font-semibold tracking-[-0.01em]">{title}</dt>
                <dd className="mt-2 max-w-[36ch] text-pretty leading-relaxed text-muted-foreground">{body}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <footer className="mx-auto flex max-w-300 flex-wrap justify-between gap-x-8 gap-y-2 px-7 pb-10 text-[0.9375rem] text-muted-foreground sm:px-16">
        <p>Secure DNS Manager is open source under the MIT license.</p>
        <a
          href={REPOSITORY}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          View the code on GitHub
        </a>
      </footer>
    </>
  )
}
