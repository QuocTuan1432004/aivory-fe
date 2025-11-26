"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import ChatInterface from "@/components/chat-interface"
import { getCurrentUser } from "@/lib/storage"

export default function ChatPage() {
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.push("/")
      return
    }
    setUser(currentUser)
  }, [router])

  if (!user) return null

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#003d82] to-purple-600 bg-clip-text text-transparent mb-2">
            Chat với AI Agent
          </h1>
          <p className="text-gray-600">Luyện hội thoại, ngữ pháp, viết luận và từ vựng với AI thông minh</p>
        </div>

        <ChatInterface user={user} />
      </div>
    </DashboardLayout>
  )
}
