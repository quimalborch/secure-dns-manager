import type React from "react"
import { useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { Check, TriangleAlert, X } from "lucide-react"
import { Glass } from "@/components/glass"
import { useDictionary } from "@/components/i18n-provider"

const DURATION = 10_000

interface NotificationProps {
  message: string
  type: "success" | "error"
  onClose: () => void
}

export const Notification: React.FC<NotificationProps> = ({ message, type, onClose }) => {
  const t = useDictionary()
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    const timer = setTimeout(() => close.current(), DURATION)
    return () => clearTimeout(timer)
  }, [])

  const isError = type === "error"

  return (
    <motion.div
      role={isError ? "alert" : "status"}
      initial={{ y: 120 }}
      animate={{ y: 0 }}
      exit={{ y: 160 }}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      className="fixed inset-x-4 bottom-4 z-60 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-100"
    >
      <Glass className="glass-solid flex items-center gap-3 rounded-[1.75rem] py-3 pl-4 pr-3">
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-white ${
            isError ? "bg-destructive" : "bg-primary"
          }`}
        >
          {isError ? <TriangleAlert className="h-4.5 w-4.5" /> : <Check className="h-5 w-5" />}
        </span>
        <p className="min-w-0 flex-1 wrap-break-word font-medium leading-snug">{message}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.dismiss}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-foreground/5"
        >
          <X className="h-4.5 w-4.5" />
        </button>
        <span
          aria-hidden="true"
          className={`absolute inset-x-7 bottom-0 h-0.5 origin-left rounded-full ${isError ? "bg-destructive" : "bg-primary"}`}
          style={{ animation: `countdown ${DURATION}ms linear forwards` }}
        />
      </Glass>
    </motion.div>
  )
}
