import type React from "react"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"

interface NotificationProps {
  message: string
  type: "success" | "error"
  onClose: () => void
}

export const Notification: React.FC<NotificationProps> = ({ message, type, onClose }) => {
  const [progress, setProgress] = useState(100)

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((oldProgress) => {
        if (oldProgress <= 0) {
          clearInterval(timer)
          onClose()
          return 0
        }
        return oldProgress - 1
      })
    }, 100)

    return () => {
      clearInterval(timer)
    }
  }, [onClose])

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      className={`fixed bottom-4 right-4 w-80 bg-gray-800 text-white p-4 rounded-lg shadow-lg ${
        type === "error" ? "border-l-4 border-red-500" : "border-l-4 border-green-500"
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <p className="font-semibold">{type === "error" ? "Error" : "Success"}</p>
        <button onClick={onClose} className="text-gray-400 hover:text-white">
          <X size={18} />
        </button>
      </div>
      <p className="mb-2">{message}</p>
      <div className="w-full bg-gray-700 rounded-full h-1.5">
        <motion.div
          className={`h-1.5 rounded-full ${type === "error" ? "bg-red-500" : "bg-green-500"}`}
          initial={{ width: "100%" }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.1, ease: "linear" }}
        />
      </div>
    </motion.div>
  )
}

