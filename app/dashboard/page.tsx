"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface DnsRecord {
  id: string
  dns: string
  value: string
  token: string
}

export default function Dashboard() {
  const [records, setRecords] = useState<DnsRecord[]>([])
  const [newDns, setNewDns] = useState("")
  const [newValue, setNewValue] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const checkAuth = async () => {
    const response = await fetch("/api/check-auth")
    if (!response.ok) {
      router.push("/")
      return false
    }
    return true
  }

  useEffect(() => {
    const initializeDashboard = async () => {
      if (await checkAuth()) {
        fetchRecords()
      }
    }
    initializeDashboard()
  }, [])

  const handleUnauthorized = () => {
    router.push("/")
  }

  const fetchRecords = async () => {
    setIsLoading(true)
    if (await checkAuth()) {
      try {
        const response = await fetch("/api/dns")
        if (response.ok) {
          const data = await response.json()
          setRecords(data)
        } else {
          throw new Error("Failed to fetch records")
        }
      } catch (error) {
        console.error("Error fetching records:", error)
      }
    }
    setIsLoading(false)
  }

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault()
    if (await checkAuth()) {
      try {
        const response = await fetch("/api/dns/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dns: newDns, value: newValue }),
        })
        if (response.ok) {
          setNewDns("")
          setNewValue("")
          fetchRecords()
        } else {
          throw new Error("Failed to add DNS record")
        }
      } catch (error) {
        console.error("Error adding record:", error)
      }
    }
  }

  const handleUpdateRecord = async (id: string, newValue: string) => {
    if (await checkAuth()) {
      try {
        const response = await fetch("/api/dns/update", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, value: newValue }),
        })
        if (response.ok) {
          fetchRecords()
        } else {
          throw new Error("Failed to update DNS record")
        }
      } catch (error) {
        console.error("Error updating record:", error)
      }
    }
  }

  const handleDeleteRecord = async (id: string) => {
    if (await checkAuth()) {
      try {
        const response = await fetch("/api/dns/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        })
        if (response.ok) {
          fetchRecords()
        } else {
          throw new Error("Failed to delete DNS record")
        }
      } catch (error) {
        console.error("Error deleting record:", error)
      }
    }
  }

  if (isLoading) {
    return <div>Loading...</div>
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <form onSubmit={handleAddRecord} className="space-y-2">
        <input
          type="text"
          value={newDns}
          onChange={(e) => setNewDns(e.target.value)}
          placeholder="New DNS"
          required
          className="w-full p-2 border rounded"
        />
        <input
          type="text"
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
          placeholder="DNS Value"
          required
          className="w-full p-2 border rounded"
        />
        <button type="submit" className="w-full p-2 bg-green-500 text-white rounded">
          Add DNS Record
        </button>
      </form>
      {records.length === 0 ? (
        <p>No DNS records found. Add your first record above!</p>
      ) : (
        <ul className="space-y-2">
          {records.map((record) => (
            <li key={record.id} className="p-2 border rounded">
              <p>DNS: {record.dns}</p>
              <p>Value: {record.value}</p>
              <input
                type="text"
                placeholder="New Value"
                onChange={(e) => setNewValue(e.target.value)}
                className="w-full p-2 border rounded mt-2"
              />
              <button
                onClick={() => handleUpdateRecord(record.id, newValue)}
                className="w-full p-2 bg-blue-500 text-white rounded mt-2"
              >
                Update Value
              </button>
              <button
                onClick={() => handleDeleteRecord(record.id)}
                className="w-full p-2 bg-red-500 text-white rounded mt-2"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

