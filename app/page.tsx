"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Loader2, Lock, Globe, Shield, Key } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "@/components/ui/use-toast"
import { BackgroundAnimation } from "@/components/background-animation"

export default function Login() {
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      if (response.ok) {
        router.push("/dashboard")
      } else {
        throw new Error("Login failed")
      }
    } catch (error) {
      console.error("Login error:", error)
      toast({
        title: "Error",
        description: "Login failed. Please try again.",
        variant: "destructive",
      })
    }
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-black/70 text-white flex flex-col justify-center items-center p-4">
      <BackgroundAnimation />
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-green-500 flex items-center justify-center">
              <Lock className="mr-2" /> Secure DNS Manager
            </CardTitle>
            <CardDescription className="text-center text-gray-400">
              Enter your password to access the encrypted DNS records
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="bg-gray-800 text-white border-gray-700"
                />
              </div>
              <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  <>
                    <Key className="mr-2 h-4 w-4" />
                    Login
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="mt-8 text-center max-w-2xl"
      >
        <h2 className="text-2xl font-bold text-green-500 mb-4">About Secure DNS Manager</h2>
        <p className="text-gray-400 mb-4">
          Secure DNS Manager is a cutting-edge application designed for managing encrypted DNS records with unparalleled
          privacy and security. Built with Next.js and leveraging client-side AES-256-CBC encryption, it ensures that
          your sensitive DNS information remains protected at all times.
        </p>
        <div className="flex justify-center space-x-4 mb-4">
          <div className="flex items-center">
            <Globe className="text-green-500 mr-2" />
            <span>Encrypted DNS Management</span>
          </div>
          <div className="flex items-center">
            <Shield className="text-green-500 mr-2" />
            <span>Client-Side Encryption</span>
          </div>
        </div>
        <p className="text-gray-400">Visit our GitHub repository for more information:</p>
        <a
          href="https://github.com/quimalborch/secure-dns-manager"
          target="_blank"
          rel="noopener noreferrer"
          className="text-green-500 hover:underline"
        >
          https://github.com/quimalborch/secure-dns-manager
        </a>
      </motion.div>
    </div>
  )
}

