import { CipherLens } from "@/components/cipher-lens"
import { Glass } from "@/components/glass"
import { LoginForm } from "@/components/login-form"
import { SiteHeader } from "@/components/site-header"
import { Sky } from "@/components/sky"
import { getDictionary } from "@/lib/i18n/server"

const REPOSITORY = "https://github.com/quimalborch/secure-dns-manager"

const ANONDNS = "https://anondns.net/"

const PORTFOLIO = "https://quimalborch.com"

const FOOTER_LINK = "font-medium text-primary underline-offset-4 hover:underline"

export default async function Home() {
  const t = (await getDictionary()).home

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
            <h1 className="display text-center text-[clamp(3.5rem,10vw,8rem)]">{t.title}</h1>
            <p className="mx-auto mb-10 mt-6 max-w-136 text-balance text-center text-lg leading-snug text-foreground/80 sm:text-2xl sm:leading-snug">
              {t.intro}
            </p>
            <LoginForm />
          </div>
        </section>

        <section className="mx-auto max-w-300 px-2 pt-24 sm:px-6 sm:pt-36">
          <h2 className="display mx-auto mb-12 max-w-200 text-center text-[clamp(2.5rem,6vw,4.75rem)] sm:mb-16">
            {t.storedTitle}
          </h2>
          <CipherLens />
          <dl className="grid gap-10 px-3 py-20 sm:grid-cols-3 sm:gap-12 sm:px-12 sm:py-24">
            {t.facts.map(({ title, body }) => (
              <div key={title}>
                <dt className="text-lg font-semibold tracking-[-0.01em]">{title}</dt>
                <dd className="mt-2 max-w-[36ch] text-pretty leading-relaxed text-muted-foreground">{body}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <footer className="mx-auto flex max-w-300 flex-wrap justify-between gap-x-8 gap-y-2 px-7 pb-10 text-[0.9375rem] text-muted-foreground sm:px-16">
        <div className="space-y-2">
          <p>{t.license}</p>
          <p>
            {t.credit}{" "}
            <a href={ANONDNS} target="_blank" rel="noopener noreferrer" className={FOOTER_LINK}>
              anondns.net
            </a>
            .
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" className={FOOTER_LINK}>
            {t.viewCode}
          </a>
          <a href={PORTFOLIO} target="_blank" rel="noopener noreferrer" className={FOOTER_LINK}>
            {t.portfolio}
          </a>
        </div>
      </footer>
    </>
  )
}
