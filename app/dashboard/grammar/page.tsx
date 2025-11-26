"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import GrammarChecker from "@/components/grammar-checker"
import { getCurrentUser } from "@/lib/storage"

export default function GrammarPage() {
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
          <h1 className="text-4xl font-bold text-blue-900 mb-2">Kiểm tra ngữ pháp</h1>
          <p className="text-blue-700">AI sẽ giúp bạn kiểm tra và sửa lỗi ngữ pháp trong câu tiếng Anh</p>
        </div>
        <GrammarChecker />
      </div>
    </DashboardLayout>
  )
}
