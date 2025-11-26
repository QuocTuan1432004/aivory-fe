"use client"

import { Card } from "@/components/ui/card"
import { Users, BookOpen, MessageCircle, TrendingUp } from "lucide-react"

export default function AdminOverview() {
  const stats = [
    {
      icon: Users,
      label: "Tổng người dùng",
      value: "2,543",
      change: "+12%",
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: BookOpen,
      label: "Bài học",
      value: "156",
      change: "+8",
      color: "bg-green-100 text-green-600",
    },
    {
      icon: MessageCircle,
      label: "Lượt chat",
      value: "45,230",
      change: "+23%",
      color: "bg-purple-100 text-purple-600",
    },
    {
      icon: TrendingUp,
      label: "Tỷ lệ hoạt động",
      value: "78%",
      change: "+5%",
      color: "bg-yellow-100 text-yellow-600",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-blue-900">Tổng quan hệ thống</h1>
        <p className="text-blue-700 mt-2">Thống kê và quản lý toàn bộ hệ thống Aivory</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <Card key={idx} className="p-6 border-blue-200">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-blue-700 text-sm font-medium">{stat.label}</p>
                <p className="text-3xl font-bold text-blue-900 mt-2">{stat.value}</p>
                <p className="text-green-600 text-sm mt-2">{stat.change}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6 border-blue-200">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Hoạt động gần đây</h3>
          <div className="space-y-3">
            {[
              { user: "Nguyễn Văn A", action: "Hoàn thành bài học", time: "5 phút trước" },
              { user: "Trần Thị B", action: "Chat với AI 30 phút", time: "15 phút trước" },
              { user: "Lê Văn C", action: "Kiểm tra ngữ pháp", time: "1 giờ trước" },
              { user: "Phạm Thị D", action: "Tra cứu 5 từ mới", time: "2 giờ trước" },
            ].map((activity, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200"
              >
                <div>
                  <p className="font-medium text-blue-900">{activity.user}</p>
                  <p className="text-sm text-blue-600">{activity.action}</p>
                </div>
                <p className="text-xs text-blue-600">{activity.time}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 border-blue-200">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Bài học phổ biến</h3>
          <div className="space-y-3">
            {[
              { title: "Present Simple Tense", views: 1234 },
              { title: "Common Phrasal Verbs", views: 987 },
              { title: "Business English", views: 756 },
              { title: "Pronunciation Guide", views: 654 },
            ].map((lesson, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200"
              >
                <p className="font-medium text-blue-900">{lesson.title}</p>
                <p className="text-sm font-semibold text-blue-600">{lesson.views} lượt xem</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
