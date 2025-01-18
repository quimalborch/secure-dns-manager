'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface DnsRecord {
  id: string
  dns: string
  value: string
  token: string
}

export default function Dashboard() {
  const [records, setRecords] = useState<DnsRecord[]>([])
  const [newDns, setNewDns] = useState('')
  const [newValue, setNewValue] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const storedPassword = sessionStorage.getItem('password')
    if (storedPassword) {
      setPassword(storedPassword)
      fetchRecords(storedPassword)
    }
  }, [])

  const fetchRecords = async (pass: string) => {
    try {
      const response = await fetch('/api/dns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pass }),
      })
      if (response.ok) {
        const data = await response.json()
        setRecords(data)
      } else {
        throw new Error('Failed to fetch records')
      }
    } catch (error) {
      console.error('Error fetching records:', error)
      setError('Failed to fetch DNS records. Please try again.')
    }
  }

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      const response = await fetch('/api/dns/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dns: newDns, value: newValue, password }),
      })
      if (response.ok) {
        setNewDns('')
        setNewValue('')
        fetchRecords(password)
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to add DNS record')
      }
    } catch (error) {
      console.error('Error adding record:', error)
      setError(error instanceof Error ? error.message : 'Failed to add DNS record')
    }
  }

  const handleUpdateRecord = async (id: string, newValue: string) => {
    setError(null)
    try {
      const response = await fetch('/api/dns/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, value: newValue, password }),
      })
      if (response.ok) {
        fetchRecords(password)
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to update DNS record')
      }
    } catch (error) {
      console.error('Error updating record:', error)
      setError(error instanceof Error ? error.message : 'Failed to update DNS record')
    }
  }

  const handleDeleteRecord = async (id: string) => {
    setError(null)
    try {
      const response = await fetch('/api/dns/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, password }),
      })
      if (response.ok) {
        fetchRecords(password)
      } else {
        throw new Error('Failed to delete DNS record')
      }
    } catch (error) {
      console.error('Error deleting record:', error)
      setError('Failed to delete DNS record. Please try again.')
    }
  }

  if (!password) {
    return (
      <div>
        <input
          type="password"
          placeholder="Enter your password"
          onChange={(e) => {
            const pass = e.target.value
            setPassword(pass)
            sessionStorage.setItem('password', pass)
            fetchRecords(pass)
          }}
          className="w-full p-2 border rounded"
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      {error && <p className="text-red-500">{error}</p>}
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

