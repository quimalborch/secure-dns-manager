'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PasswordInput } from '../components/PasswordInput'

export default function Home() {
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleLogin = async (password: string) => {
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (response.ok) {
        router.push('/dashboard')
      } else {
        setError('Login failed. Please try again.')
      }
    } catch (error) {
      console.error('Login error:', error)
      setError('An error occurred. Please try again.')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Enter your password
          </h2>
        </div>
        {error && <p className="text-red-500 text-center">{error}</p>}
        <PasswordInput onSubmit={handleLogin} />
      </div>
    </div>
  )
}

