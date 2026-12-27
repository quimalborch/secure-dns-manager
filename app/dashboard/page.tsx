"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Clock, Loader2, Plus } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Glass } from "@/components/glass"
import { useDictionary } from "@/components/i18n-provider"
import { Notification } from "@/components/Notification"
import { SiteHeader } from "@/components/site-header"
import { Sky } from "@/components/sky"
import { useRecentChanges } from "@/hooks/use-recent-changes"
import { fill } from "@/lib/i18n/fill"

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

/** Sent by /api/dns in place of a field it can't decrypt. */
const UNREADABLE = "Decryption failed"

/** An error whose message is already written for the person using the app. */
class ShownError extends Error {}

const messageOf = (error: unknown, fallback: string) => (error instanceof ShownError ? error.message : fallback)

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

const fetchRecords = async (
  setRecords: (records: DnsRecord[]) => void,
  setIsLoading: (loading: boolean) => void,
  failure: string,
) => {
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
    throw new ShownError(failure)
  }
  setIsLoading(false)
}

export default function Dashboard() {
  const { dashboard: t, errors } = useDictionary()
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
  const { isRecent, hasRecentDeletion, markChanged, markDeletion } = useRecentChanges()
  const router = useRouter()

  const loadRecords = async () => {
    setIsLoading(true)
    setHasLoadError(false)
    if (await checkAuth()) {
      try {
        await fetchRecords(setRecords, setIsLoading, errors.load)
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
          message: errors.invalidIp,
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
          markChanged(data.id)
          setNewDns("")
          setNewValue("")
          await fetchRecords(setRecords, setIsLoading, errors.load)
          setNotification({
            message: fill(t.added, `${newDns}.anondns.net`),
            type: "success",
          })
        } else {
          throw new ShownError(data.error || errors.add)
        }
      } catch (error) {
        console.error("Error adding record:", error)
        setNotification({
          message: messageOf(error, errors.add),
          type: "error",
        })
      }
    }
    setIsAddingRecord(false)
  }

  const handleUpdateRecord = async (id: string, newValue: string) => {
    if (!isValidIPv4(newValue)) {
      setNotification({ message: errors.invalidIp, type: "error" })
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
          markChanged(id)
          setIsDialogOpen(false)
          await fetchRecords(setRecords, setIsLoading, errors.load)
          setNotification({
            message: t.updated,
            type: "success",
          })
        } else {
          throw new ShownError(data.error || errors.update)
        }
      } catch (error) {
        console.error("Error updating record:", error)
        setNotification({
          message: messageOf(error, errors.update),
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
          markDeletion()
          setRecords((records) => records.filter((record) => record.id !== id))
          setIsDialogOpen(false)
          setNotification({
            message: t.deleted,
            type: "success",
          })
        } else {
          throw new ShownError(data.error || errors.delete)
        }
      } catch (error) {
        console.error("Error deleting record:", error)
        setNotification({
          message: messageOf(error, errors.delete),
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
    !dialog ? "" : dialog.record.dns === UNREADABLE ? t.thisRecord : `${dialog.record.dns}.anondns.net`

  return (
    <main className="min-h-screen p-2 sm:p-4">
      <section className="relative overflow-hidden rounded-[2.25rem] sm:rounded-[3.5rem]">
        <Sky cover={1.1} />
        <SiteHeader>
          <Glass className="rounded-full" bezel={14} strength={24}>
            <button type="button" onClick={handleLogout} className="btn max-sm:px-4">
              {t.logout}
            </button>
          </Glass>
        </SiteHeader>
        <div className="relative mx-auto max-w-5xl px-3 pb-14 pt-12 sm:px-8 sm:pb-20 sm:pt-16">
          <h1 className="display text-center text-[clamp(3.25rem,8vw,6rem)]">{t.title}</h1>
          <form onSubmit={handleAddRecord} className="mt-9 sm:mt-12">
            <Glass className="rounded-[2.25rem] p-3 md:flex md:h-21 md:items-center md:rounded-full md:p-0 md:pl-9 md:pr-5">
              <label className="flex h-14 min-w-0 cursor-text items-center rounded-full px-4 text-lg has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-primary md:-ml-4 md:flex-3">
                <span className="sr-only">{t.name}</span>
                <input
                  type="text"
                  value={newDns}
                  onChange={(e) => setNewDns(e.target.value)}
                  placeholder={t.newName}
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
                <span className="sr-only">{t.address}</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder={t.address}
                  autoComplete="off"
                  required
                  className="field tabular-nums"
                />
              </label>
              <button type="submit" disabled={isAddingRecord} className="btn btn-primary h-12 px-6 max-md:mt-2 max-md:w-full">
                {isAddingRecord ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
                {t.add}
              </button>
            </Glass>
          </form>
        </div>
      </section>

      <section aria-label={t.saved} aria-busy={isLoading} className="mx-auto max-w-5xl px-4 py-10 sm:px-8 sm:py-14">
        {hasRecentDeletion && !isLoading && (
          <p role="status" className="mb-4 flex items-start gap-3 rounded-3xl bg-secondary px-5 py-4 leading-snug">
            <Clock aria-hidden="true" className="mt-px h-5 w-5 shrink-0 text-primary" />
            {t.recentDeletion}
          </p>
        )}
        {isLoading ? (
          <div role="status" className="space-y-10 py-7">
            <span className="sr-only">{t.loading}</span>
            {["w-3/5", "w-2/5", "w-1/2"].map((width) => (
              <div key={width} className={`h-9 animate-pulse rounded-full bg-secondary ${width}`} />
            ))}
          </div>
        ) : hasLoadError ? (
          <div className="py-14 text-center">
            <h2 className="display text-4xl sm:text-5xl">{t.loadErrorTitle}</h2>
            <p className="mx-auto mb-7 mt-4 max-w-[40ch] text-lg text-muted-foreground">
              {t.loadErrorBody}
            </p>
            <button type="button" onClick={loadRecords} className="btn btn-primary">
              {t.retry}
            </button>
          </div>
        ) : records.length === 0 ? (
          <div className="py-14 text-center">
            <h2 className="display text-4xl sm:text-5xl">{t.emptyTitle}</h2>
            <p className="mx-auto mt-4 max-w-[44ch] text-pretty text-lg text-muted-foreground">
              {t.emptyBody}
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
                  className="overflow-y-clip border-b border-border last:border-0"
                >
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-5 md:grid-cols-[minmax(0,1fr)_10rem_auto] md:gap-x-8 md:py-6">
                    <h2 className="col-span-2 wrap-break-word font-display text-[1.75rem] leading-tight tracking-[-0.035em] md:col-span-1 md:text-[2.25rem]">
                      {record.dns === UNREADABLE ? (
                        t.unreadableName
                      ) : (
                        <>
                          {record.dns}
                          <span className="text-foreground/60">.anondns.net</span>
                        </>
                      )}
                    </h2>
                    <p className="text-lg tabular-nums text-muted-foreground">
                      {record.value === UNREADABLE ? t.unreadableValue : record.value}
                    </p>
                    <div className="flex">
                      <button
                        type="button"
                        onClick={() => openDialog("edit", record)}
                        aria-label={fill(t.editLabel, record.dns === UNREADABLE ? t.thisRecord : record.dns)}
                        className="btn btn-quiet px-4"
                      >
                        {t.edit}
                      </button>
                      <button
                        type="button"
                        onClick={() => openDialog("delete", record)}
                        aria-label={fill(t.deleteLabel, record.dns === UNREADABLE ? t.thisRecord : record.dns)}
                        className="btn px-4 text-destructive hover:bg-destructive/10 max-md:-mr-4 md:-mr-4"
                      >
                        {t.delete}
                      </button>
                    </div>
                    {isRecent(record.id) && (
                      <p className="col-span-full mt-1 flex items-start gap-2 text-[0.9375rem] leading-snug text-primary">
                        <Clock aria-hidden="true" className="mt-px h-4.5 w-4.5 shrink-0" />
                        {t.recentChange}
                      </p>
                    )}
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
                {dialog.action === "edit" ? t.editTitle : t.deleteTitle}
              </DialogTitle>
              <DialogDescription className="mt-4 text-pretty wrap-break-word text-base leading-relaxed">
                {dialog.action === "edit"
                  ? fill(t.editBody, dialogName)
                  : fill(t.deleteBody, dialogName)}
              </DialogDescription>
              {dialog.action === "edit" && (
                <label className="mt-6 block font-medium">
                  {t.address}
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
              <div className="mt-7 flex flex-wrap justify-end gap-3">
                <button type="button" onClick={() => setIsDialogOpen(false)} className="btn btn-quiet">
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className={`btn ${dialog.action === "edit" ? "btn-primary" : "btn-danger"}`}
                >
                  {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {dialog.action === "edit" ? t.save : t.confirmDelete}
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
