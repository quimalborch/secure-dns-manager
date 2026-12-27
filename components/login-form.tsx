"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react"
import { Glass } from "@/components/glass"

export function LoginForm() {
  const [password, setPassword] = useState("")
  const [isVisible, setIsVisible] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      if (response.ok) {
        router.push("/dashboard")
        return
      }
      throw new Error("Login failed")
    } catch (error) {
      console.error("Login error:", error)
      setError("Your vault didn't open. Check your connection and try again.")
    }
    setIsLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-2xl">
      <Glass className="flex h-18 items-center gap-1 rounded-full pl-6 pr-3 has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-primary sm:h-21 sm:pl-9 sm:pr-5">
        <input
          type={isVisible ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          aria-label="Password"
          aria-describedby="password-help"
          autoComplete="current-password"
          required
          className="field h-full text-lg"
        />
        <button
          type="button"
          onClick={() => setIsVisible(!isVisible)}
          aria-label={isVisible ? "Hide password" : "Show password"}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-white/50"
        >
          {isVisible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
        <button
          type="submit"
          disabled={isLoading}
          aria-label="Open vault"
          className="btn btn-primary h-12 w-12 px-0"
        >
          {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" />}
        </button>
      </Glass>
      <p role="alert" className="mt-4 text-center font-medium text-destructive empty:hidden">
        {error}
      </p>
      <p id="password-help" className="mx-auto mt-5 max-w-104 text-balance text-center text-[0.9375rem] leading-relaxed text-foreground/80">
        First time here? Any password you choose opens a new vault. It can&apos;t be recovered, so keep it safe.
      </p>
    </form>
  )
}
