"use client"

import { Card } from "@/components/ui/card"
import { CheckCircle, Award } from "lucide-react"
import { useEffect, useState } from "react"
import { getUserProgress, getCurrentUser, type UserProgress } from "@/lib/storage"

export default function RecentActivity() {
  const [progress, setProgress] = useState<UserProgress | null>(null)

  useEffect(() => {
    const user = getCurrentUser()
    if (user) {
      const userProgress = getUserProgress(user.id)
      setProgress(userProgress)
    }
  }, [])

  if (!progress || progress.recentActivity.length === 0) {
    return (
      <Card className="p-6 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Hoạt động gần đây</h3>
        <p className="text-blue-600">Chưa có hoạt động nào</p>
      </Card>
    )
  }

  return (
    <Card className="p-6 border-blue-200">
      <h3 className="text-lg font-semibold text-blue-900 mb-4">Hoạt động gần đây</h3>
      <div className="space-y-4">
        {progress.recentActivity.map((activity, idx) => (
          <div key={idx} className="flex items-start gap-4 pb-4 border-b border-blue-100 last:border-0">
            <div className="p-2 bg-blue-100 rounded-lg">
              {idx === 0 ? (
                <CheckCircle className="w-5 h-5 text-blue-600" />
              ) : (
                <Award className="w-5 h-5 text-blue-600" />
              )}
            </div>
            <div className="flex-1">
              <p className="font-medium text-blue-900">{activity.activity}</p>
              <p className="text-sm text-blue-600">{activity.date}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-blue-600">+{activity.points}</p>
              <p className="text-xs text-blue-600">điểm</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
