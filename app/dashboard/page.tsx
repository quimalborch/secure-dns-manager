"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Loader2, Plus } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Glass } from "@/components/glass"
import { Notification } from "@/components/Notification"
import { SiteHeader } from "@/components/site-header"
import { Sky } from "@/components/sky"

interface DnsRecord {
  id: string
  dns: string
  value: string
  token: string
}

interface NotificationState {
  message: string
  type: "success" | "error"
}

type OpenDialog = { action: "edit" | "delete"; record: DnsRecord }

const INVALID_IP = "That isn't a valid IPv4 address. Use four numbers, like 203.0.113.42."
const UNREADABLE = "Decryption failed"

const isValidIPv4 = (ip: string) => {
  const regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/
  return regex.test(ip)
}

const checkAuth = async () => {
  const response = await fetch("/api/check-auth")
  if (!response.ok) {
    window.location.href = "/"
    return false
  }
  return true
}

const fetchRecords = async (setRecords: (records: DnsRecord[]) => void, setIsLoading: (loading: boolean) => void) => {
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
    throw new Error("Failed to fetch DNS records. Please try again.")
  }
  setIsLoading(false)
}

export default function Dashboard() {
  const [records, setRecords] = useState<DnsRecord[]>([])
  const [newDns, setNewDns] = useState("")
  const [newValue, setNewValue] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isAddingRecord, setIsAddingRecord] = useState(false)
  const [notification, setNotification] = useState<NotificationState | null>(null)
  const [hasLoadError, setHasLoadError] = useState(false)
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editValue, setEditValue] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const router = useRouter()

  const loadRecords = async () => {
    setIsLoading(true)
    setHasLoadError(false)
    if (await checkAuth()) {
      try {
        await fetchRecords(setRecords, setIsLoading)
      } catch (error) {
        setHasLoadError(true)
        setIsLoading(false)
      }
    }
  }

  useEffect(() => {
    loadRecords()
  }, [])

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsAddingRecord(true)
    if (await checkAuth()) {
      if (!isValidIPv4(newValue)) {
        setNotification({
          message: INVALID_IP,
          type: "error",
        })
        setIsAddingRecord(false)
        return
      }
      try {
        const response = await fetch("/api/dns/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dns: newDns, value: newValue }),
        })
        const data = await response.json()

        if (response.ok) {
          setNewDns("")
          setNewValue("")
          await fetchRecords(setRecords, setIsLoading)
          setNotification({
            message: `${newDns}.anondns.net added`,
            type: "success",
          })
        } else {
          throw new Error(data.error || "Failed to add DNS record")
        }
      } catch (error) {
        console.error("Error adding record:", error)
        setNotification({
          message: error instanceof Error ? error.message : "Failed to add DNS record. Please try again.",
          type: "error",
        })
      }
    }
    setIsAddingRecord(false)
  }

  const handleUpdateRecord = async (id: string, newValue: string) => {
    if (!isValidIPv4(newValue)) {
      setNotification({ message: INVALID_IP, type: "error" })
      return
    }
    if (await checkAuth()) {
      try {
        const response = await fetch("/api/dns/update", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, value: newValue }),
        })
        const data = await response.json()

        if (response.ok) {
          setIsDialogOpen(false)
          await fetchRecords(setRecords, setIsLoading)
          setNotification({
            message: "Address updated",
            type: "success",
          })
        } else {
          throw new Error(data.error || "Failed to update DNS record")
        }
      } catch (error) {
        console.error("Error updating record:", error)
        setNotification({
          message: error instanceof Error ? error.message : "Failed to update DNS record. Please try again.",
          type: "error",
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
        const data = await response.json()

        if (response.ok) {
          setRecords((records) => records.filter((record) => record.id !== id))
          setIsDialogOpen(false)
          setNotification({
            message: "Name deleted",
            type: "success",
          })
        } else {
          throw new Error(data.error || "Failed to delete DNS record")
        }
      } catch (error) {
        console.error("Error deleting record:", error)
        setNotification({
          message: error instanceof Error ? error.message : "Failed to delete DNS record. Please try again.",
          type: "error",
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

  const openDialog = (action: OpenDialog["action"], record: DnsRecord) => {
    setDialog({ action, record })
    setEditValue(record.value === UNREADABLE ? "" : record.value)
    setIsDialogOpen(true)
  }

  const handleDialogSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!dialog) return
    setIsSaving(true)
    if (dialog.action === "edit") {
      await handleUpdateRecord(dialog.record.id, editValue)
    } else {
      await handleDeleteRecord(dialog.record.id)
    }
    setIsSaving(false)
  }

  const dialogName =
    dialog && (dialog.record.dns === UNREADABLE ? "this record" : `${dialog.record.dns}.anondns.net`)

  return (
    <main className="min-h-screen p-2 sm:p-4">
      <section className="relative overflow-hidden rounded-[2.25rem] sm:rounded-[3.5rem]">
        <Sky cover={1.1} />
        <SiteHeader>
          <Glass className="rounded-full" bezel={14} strength={24}>
            <button type="button" onClick={handleLogout} className="btn">
              Log out
            </button>
          </Glass>
        </SiteHeader>
        <div className="relative mx-auto max-w-5xl px-3 pb-14 pt-12 sm:px-8 sm:pb-20 sm:pt-16">
          <h1 className="display text-center text-[clamp(3.25rem,8vw,6rem)]">Your names</h1>
          <form onSubmit={handleAddRecord} className="mt-9 sm:mt-12">
            <Glass className="rounded-[2.25rem] p-3 md:flex md:h-21 md:items-center md:rounded-full md:p-0 md:pl-9 md:pr-5">
              <label className="flex h-14 min-w-0 cursor-text items-center rounded-full px-4 text-lg has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-primary md:-ml-4 md:flex-3">
                <span className="sr-only">Name</span>
                <input
                  type="text"
                  value={newDns}
                  onChange={(e) => setNewDns(e.target.value)}
                  placeholder="New name"
                  autoCapitalize="none"
                  autoComplete="off"
                  spellCheck={false}
                  required
                  className="field"
                />
                <span className="shrink-0 pl-2 text-foreground/75">.anondns.net</span>
              </label>
              <span aria-hidden="true" className="mx-4 block h-px bg-foreground/15 md:mx-2 md:h-9 md:w-px" />
              <label className="flex h-14 min-w-0 cursor-text items-center rounded-full px-4 text-lg has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-primary md:mr-3 md:flex-2">
                <span className="sr-only">IPv4 address</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="IPv4 address"
                  autoComplete="off"
                  required
                  className="field tabular-nums"
                />
              </label>
              <button type="submit" disabled={isAddingRecord} className="btn btn-primary h-12 px-6 max-md:mt-2 max-md:w-full">
                {isAddingRecord ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
                Add name
              </button>
            </Glass>
          </form>
        </div>
      </section>

      <section aria-label="Saved names" aria-busy={isLoading} className="mx-auto max-w-5xl px-4 py-10 sm:px-8 sm:py-14">
        {isLoading ? (
          <div role="status" className="space-y-10 py-7">
            <span className="sr-only">Loading your names</span>
            {["w-3/5", "w-2/5", "w-1/2"].map((width) => (
              <div key={width} className={`h-9 animate-pulse rounded-full bg-secondary ${width}`} />
            ))}
          </div>
        ) : hasLoadError ? (
          <div className="py-14 text-center">
            <h2 className="display text-4xl sm:text-5xl">Your names didn&apos;t load</h2>
            <p className="mx-auto mb-7 mt-4 max-w-[40ch] text-lg text-muted-foreground">
              The database didn&apos;t answer. Nothing has been changed or deleted.
            </p>
            <button type="button" onClick={loadRecords} className="btn btn-primary">
              Try again
            </button>
          </div>
        ) : records.length === 0 ? (
          <div className="py-14 text-center">
            <h2 className="display text-4xl sm:text-5xl">This vault is empty</h2>
            <p className="mx-auto mt-4 max-w-[44ch] text-pretty text-lg text-muted-foreground">
              Add your first name above. If you expected to see names here, log out and check your password: each one
              opens a different vault.
            </p>
          </div>
        ) : (
          <ul>
            <AnimatePresence initial={false}>
              {records.map((record) => (
                <motion.li
                  key={record.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden border-b border-border last:border-0"
                >
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-5 md:grid-cols-[minmax(0,1fr)_10rem_auto] md:gap-x-8 md:py-6">
                    <h2 className="col-span-2 wrap-break-word font-display text-[1.75rem] leading-tight tracking-[-0.035em] md:col-span-1 md:text-[2.25rem]">
                      {record.dns === UNREADABLE ? (
                        "Unreadable record"
                      ) : (
                        <>
                          {record.dns}
                          <span className="text-foreground/60">.anondns.net</span>
                        </>
                      )}
                    </h2>
                    <p className="text-lg tabular-nums text-muted-foreground">
                      {record.value === UNREADABLE ? "Couldn't decrypt" : record.value}
                    </p>
                    <div className="flex">
                      <button
                        type="button"
                        onClick={() => openDialog("edit", record)}
                        aria-label={`Edit address of ${record.dns}`}
                        className="btn btn-quiet px-4"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => openDialog("delete", record)}
                        aria-label={`Delete ${record.dns}`}
                        className="btn px-4 text-destructive hover:bg-destructive/10 max-md:-mr-4 md:-mr-4"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-120 gap-0 rounded-[2.25rem] border-0 p-7 shadow-[0_40px_80px_-30px_hsl(200_60%_20%/0.5)] sm:rounded-[2.25rem] sm:p-9 [&>button:last-child]:right-7 [&>button:last-child]:top-7">
          {dialog && (
            <form onSubmit={handleDialogSubmit}>
              <DialogTitle className="display pr-8 text-4xl font-normal leading-none tracking-[-0.045em] sm:text-[2.75rem]">
                {dialog.action === "edit" ? "Edit address" : "Delete this name?"}
              </DialogTitle>
              <DialogDescription className="mt-4 text-pretty wrap-break-word text-base leading-relaxed">
                {dialog.action === "edit"
                  ? `Choose where ${dialogName} points.`
                  : `This removes ${dialogName} and its token from your vault. The name stays registered at anondns.net, but you won't be able to change where it points.`}
              </DialogDescription>
              {dialog.action === "edit" && (
                <label className="mt-6 block font-medium">
                  IPv4 address
                  <input
                    type="text"
                    inputMode="decimal"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    autoComplete="off"
                    required
                    className="field mt-2 h-14 rounded-full px-5 text-lg font-normal tabular-nums ring-1 ring-input focus:ring-2 focus:ring-primary"
                  />
                </label>
              )}
              <div className="mt-7 flex justify-end gap-3">
                <button type="button" onClick={() => setIsDialogOpen(false)} className="btn btn-quiet">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className={`btn ${dialog.action === "edit" ? "btn-primary" : "btn-danger"}`}
                >
                  {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {dialog.action === "edit" ? "Save address" : "Delete name"}
                </button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AnimatePresence>
        {notification && (
          <Notification
            key={notification.message + notification.type}
            message={notification.message}
            type={notification.type}
            onClose={() => setNotification(null)}
          />
        )}
      </AnimatePresence>
    </main>
  )
}
