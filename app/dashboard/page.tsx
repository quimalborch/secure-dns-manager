"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Loader2, Shield, Trash2, RefreshCw, Plus, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/use-toast"
import { BackgroundAnimation } from "@/components/background-animation"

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
  const [isAddingRecord, setIsAddingRecord] = useState(false)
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
        toast({
          title: "Error",
          description: "Failed to fetch DNS records. Please try again.",
          variant: "destructive",
        })
      }
    }
    setIsLoading(false)
  }

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsAddingRecord(true)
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
          toast({
            title: "Success",
            description: "DNS record added successfully.",
          })
        } else {
          throw new Error("Failed to add DNS record")
        }
      } catch (error) {
        console.error("Error adding record:", error)
        toast({
          title: "Error",
          description: "Failed to add DNS record. Please try again.",
          variant: "destructive",
        })
      }
    }
    setIsAddingRecord(false)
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
          toast({
            title: "Success",
            description: "DNS record updated successfully.",
          })
        } else {
          throw new Error("Failed to update DNS record")
        }
      } catch (error) {
        console.error("Error updating record:", error)
        toast({
          title: "Error",
          description: "Failed to update DNS record. Please try again.",
          variant: "destructive",
        })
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
          setRecords(records.filter((record) => record.id !== id))
          toast({
            title: "Success",
            description: "DNS record deleted successfully.",
          })
        } else {
          throw new Error("Failed to delete DNS record")
        }
      } catch (error) {
        console.error("Error deleting record:", error)
        toast({
          title: "Error",
          description: "Failed to delete DNS record. Please try again.",
          variant: "destructive",
        })
      }
    }
  }

  const handleLogout = async () => {
    const response = await fetch("/api/logout", { method: "POST" })
    if (response.ok) {
      router.push("/")
    }
  }

  return (
    <div className="min-h-screen bg-black/70 text-white">
      <BackgroundAnimation />
      <div className="container mx-auto p-8">
        <motion.div initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-3xl font-bold text-green-500 flex items-center">
                  <Shield className="mr-2" /> Secure DNS Manager
                </CardTitle>
                <Button variant="ghost" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
              <CardDescription className="text-gray-400">
                Manage your encrypted DNS records with ultimate privacy
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center h-64">
                  <Loader2 className="h-8 w-8 animate-spin text-green-500" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-green-500">DNS</TableHead>
                      <TableHead className="text-green-500">Value</TableHead>
                      <TableHead className="text-green-500">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <AnimatePresence>
                      {records.map((record) => (
                        <motion.tr
                          key={record.id}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="border-gray-800"
                        >
                          <TableCell className="font-mono">{record.dns}</TableCell>
                          <TableCell className="font-mono">{record.value}</TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="sm">
                                    <RefreshCw className="h-4 w-4 mr-2" />
                                    Update
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="bg-gray-900 text-white">
                                  <DialogHeader>
                                    <DialogTitle>Update DNS Record</DialogTitle>
                                    <DialogDescription>Enter the new value for {record.dns}</DialogDescription>
                                  </DialogHeader>
                                  <div className="grid gap-4 py-4">
                                    <div className="grid grid-cols-4 items-center gap-4">
                                      <Label htmlFor="new-value" className="text-right">
                                        New Value
                                      </Label>
                                      <Input
                                        id="new-value"
                                        defaultValue={record.value}
                                        className="col-span-3 bg-gray-800 text-white"
                                      />
                                    </div>
                                  </div>
                                  <DialogFooter>
                                    <Button
                                      type="submit"
                                      onClick={() =>
                                        handleUpdateRecord(
                                          record.id,
                                          (document.getElementById("new-value") as HTMLInputElement).value,
                                        )
                                      }
                                    >
                                      Update Record
                                    </Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                              <Button variant="destructive" size="sm" onClick={() => handleDeleteRecord(record.id)}>
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </Button>
                            </div>
                          </TableCell>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </TableBody>
                </Table>
              )}
            </CardContent>
            <CardFooter>
              <form onSubmit={handleAddRecord} className="space-y-4 w-full">
                <div className="flex space-x-4">
                  <Input
                    type="text"
                    value={newDns}
                    onChange={(e) => setNewDns(e.target.value)}
                    placeholder="New DNS"
                    required
                    className="flex-1 bg-gray-800 text-white"
                  />
                  <Input
                    type="text"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder="DNS Value"
                    required
                    className="flex-1 bg-gray-800 text-white"
                  />
                </div>
                <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={isAddingRecord}>
                  {isAddingRecord ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Plus className="h-4 w-4 mr-2" />
                  )}
                  Add DNS Record
                </Button>
              </form>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

