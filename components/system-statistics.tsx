"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { getAllUsers, getAllResources } from "@/lib/storage"

export default function SystemStatistics() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    newUsers: 0,
    inactiveUsers: 0,
    totalLessons: 0,
    totalArticles: 0,
    totalVideos: 0,
    totalViews: 0,
  })

  useEffect(() => {
    const users = getAllUsers()
    const resources = getAllResources()

    setStats({
      totalUsers: users.length,
      activeUsers: Math.floor(users.length * 0.7),
      newUsers: Math.floor(users.length * 0.1),
      inactiveUsers: Math.floor(users.length * 0.2),
      totalLessons: resources.filter((r) => r.type === "lesson").length,
      totalArticles: resources.filter((r) => r.type === "article").length,
      totalVideos: resources.filter((r) => r.type === "video").length,
      totalViews: resources.length * 150,
    })
  }, [])

  const dailyStats = [
    { date: "Thứ 2", users: 234, chats: 1200, lessons: 450 },
    { date: "Thứ 3", users: 289, chats: 1450, lessons: 520 },
    { date: "Thứ 4", users: 267, chats: 1380, lessons: 480 },
    { date: "Thứ 5", users: 312, chats: 1650, lessons: 580 },
    { date: "Thứ 6", users: 298, chats: 1520, lessons: 540 },
    { date: "Thứ 7", users: 345, chats: 1890, lessons: 650 },
    { date: "Chủ nhật", users: 367, chats: 2100, lessons: 720 },
  ]

  const categoryStats = [
    { name: "Grammar", value: 2543 },
    { name: "Vocabulary", value: 1876 },
    { name: "Speaking", value: 1654 },
    { name: "Writing", value: 1234 },
    { name: "Listening", value: 987 },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-blue-900">Thống kê hệ thống</h1>
        <p className="text-blue-700 mt-2">Phân tích chi tiết hoạt động của hệ thống</p>
      </div>

      <Card className="p-6 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Hoạt động hàng ngày (7 ngày gần đây)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={dailyStats}>
            <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
            <XAxis dataKey="date" stroke="#1e40af" />
            <YAxis stroke="#1e40af" />
            <Tooltip contentStyle={{ backgroundColor: "#f0f9ff", border: "1px solid #bfdbfe" }} />
            <Legend />
            <Line type="monotone" dataKey="users" stroke="#2563eb" name="Người dùng mới" />
            <Line type="monotone" dataKey="chats" stroke="#7c3aed" name="Lượt chat" />
            <Line type="monotone" dataKey="lessons" stroke="#059669" name="Bài học hoàn thành" />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <Card className="p-6 border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Bài học phổ biến theo danh mục</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={categoryStats}>
            <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" />
            <XAxis dataKey="name" stroke="#1e40af" />
            <YAxis stroke="#1e40af" />
            <Tooltip contentStyle={{ backgroundColor: "#f0f9ff", border: "1px solid #bfdbfe" }} />
            <Bar dataKey="value" fill="#2563eb" name="Lượt xem" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6 border-blue-200">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Thống kê người dùng</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-blue-700">Tổng người dùng</span>
              <span className="font-bold text-blue-900">{stats.totalUsers}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-green-700">Người dùng hoạt động</span>
              <span className="font-bold text-green-900">{stats.activeUsers}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
              <span className="text-yellow-700">Người dùng mới (tuần này)</span>
              <span className="font-bold text-yellow-900">{stats.newUsers}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
              <span className="text-red-700">Người dùng không hoạt động</span>
              <span className="font-bold text-red-900">{stats.inactiveUsers}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6 border-blue-200">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Thống kê nội dung</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-blue-700">Tổng bài học</span>
              <span className="font-bold text-blue-900">{stats.totalLessons}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <span className="text-purple-700">Tổng bài viết</span>
              <span className="font-bold text-purple-900">{stats.totalArticles}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
              <span className="text-red-700">Tổng video</span>
              <span className="font-bold text-red-900">{stats.totalVideos}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-indigo-50 rounded-lg">
              <span className="text-indigo-700">Lượt xem tổng cộng</span>
              <span className="font-bold text-indigo-900">{stats.totalViews}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
