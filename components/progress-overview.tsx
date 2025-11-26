"use client"

import { Card } from "@/components/ui/card"
import { TrendingUp, BookOpen, Zap, Flame, Clock } from "lucide-react"
import { useEffect, useState } from "react"
import { getUserProgress, getCurrentUser, type UserProgress } from "@/lib/storage"

export default function ProgressOverview() {
  const [progress, setProgress] = useState<UserProgress | null>(null)

  useEffect(() => {
    const user = getCurrentUser()
    if (user) {
      const userProgress = getUserProgress(user.id)
      setProgress(userProgress)
    }
  }, [])

  if (!progress) {
    return <div>Loading...</div>
  }

  const hoursStudied = Math.floor(progress.totalMinutes / 60)
  const minutesRemaining = progress.totalMinutes % 60

  const stats = [
    {
      icon: BookOpen,
      label: "Từ vựng đã học",
      value: progress.wordsLearned,
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: Zap,
      label: "Điểm luyện tập",
      value: progress.practicePoints,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      icon: TrendingUp,
      label: "Cấp độ hiện tại",
      value: progress.currentLevel,
      color: "bg-green-100 text-green-600",
    },
    {
      icon: Flame,
      label: "Chuỗi ngày liên tiếp",
      value: `${progress.streakDays} ngày`,
      color: "bg-red-100 text-red-600",
    },
  ]

  return (
    <div className="space-y-6">
      <Card className="p-6 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-600 rounded-full">
            <Clock className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-sm text-blue-700 font-medium">Tổng thời gian học</p>
            <p className="text-3xl font-bold text-blue-900 mt-1">
              {hoursStudied}h {minutesRemaining}m
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat, idx) => (
          <Card key={idx} className="p-6 border-blue-200">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-blue-700 text-sm font-medium">{stat.label}</p>
                <p className="text-3xl font-bold text-blue-900 mt-2">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Chart */}
      <Card className="p-6 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Tiến độ học tập (7 ngày gần đây)</h3>
        <div className="space-y-3">
          {[
            { day: "Thứ 2", progress: 65 },
            { day: "Thứ 3", progress: 78 },
            { day: "Thứ 4", progress: 85 },
            { day: "Thứ 5", progress: 72 },
            { day: "Thứ 6", progress: 90 },
            { day: "Thứ 7", progress: 88 },
            { day: "Chủ nhật", progress: 95 },
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-4">
              <div className="w-16 text-sm font-medium text-blue-700">{item.day}</div>
              <div className="flex-1 bg-blue-100 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${item.progress}%` }} />
              </div>
              <div className="w-12 text-right text-sm font-semibold text-blue-900">{item.progress}%</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
