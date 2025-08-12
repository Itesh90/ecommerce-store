"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Toast, ToastViewport } from "@/components/ui/toast"

export function ToastProvider() {
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  // Only render on client
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <>
      <ToastViewport />
      {/* Add any global toast listeners here */}
    </>
  )
}
