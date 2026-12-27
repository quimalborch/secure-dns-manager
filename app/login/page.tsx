import { LoginForm } from "@/components/login-form"
import { SiteHeader } from "@/components/site-header"
import { Sky } from "@/components/sky"
import { getDictionary } from "@/lib/i18n/server"

export default async function Login() {
  const t = await getDictionary()

  return (
    <main className="p-2 sm:p-4">
      <section className="relative flex min-h-[calc(100svh-1rem)] flex-col overflow-hidden rounded-[2.25rem] sm:min-h-[calc(100svh-2rem)] sm:rounded-[3.5rem]">
        <Sky />
        <SiteHeader />
        <div className="relative m-auto w-full px-4 pb-20 pt-14 sm:px-8">
          <h1 className="display mb-10 text-center text-[clamp(3rem,8vw,6rem)]">{t.login.title}</h1>
          <LoginForm />
        </div>
      </section>
    </main>
  )
}
