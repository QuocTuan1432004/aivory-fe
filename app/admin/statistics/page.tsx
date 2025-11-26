"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import AdminLayout from "@/components/admin-layout"
import { getCurrentUser, getAllUsers } from "@/lib/storage"
import { Card } from "@/components/ui/card"
import { Bar, Line } from "react-chartjs-2"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js"

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend)

export default function StatisticsPage() {
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const userData = getCurrentUser()
    if (!userData) {
      router.push("/")
      return
    }
    if (userData.role !== "admin") {
      router.push("/dashboard")
      return
    }
    setUser(userData)
  }, [router])

  const users = getAllUsers()

  // Prepare data for charts
  const usersByLevel = users.reduce((acc: any, u: any) => {
    acc[u.level] = (acc[u.level] || 0) + 1
    return acc
  }, {})

  const barChartData = {
    labels: ["A1", "A2", "B1", "B2", "C1", "C2"],
    datasets: [
      {
        label: "Số người học",
        data: ["A1", "A2", "B1", "B2", "C1", "C2"].map((level) => usersByLevel[level] || 0),
        backgroundColor: "rgba(59, 130, 246, 0.8)",
        borderColor: "rgba(59, 130, 246, 1)",
        borderWidth: 1,
      },
    ],
  }

  // Mock learning progress data
  const lineChartData = {
    labels: ["T1", "T2", "T3", "T4", "T5", "T6", "T7"],
    datasets: [
      {
        label: "Số từ đã học",
        data: [120, 190, 250, 310, 390, 450, 520],
        borderColor: "rgba(147, 51, 234, 1)",
        backgroundColor: "rgba(147, 51, 234, 0.1)",
        tension: 0.4,
      },
      {
        label: "Điểm trung bình",
        data: [65, 68, 72, 75, 78, 82, 85],
        borderColor: "rgba(34, 197, 94, 1)",
        backgroundColor: "rgba(34, 197, 94, 0.1)",
        tension: 0.4,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top" as const,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  }

  if (!user) return null

  return (
    <AdminLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Thống kê học tập</h1>
          <p className="text-muted-foreground mt-2">Biểu đồ và báo cáo tổng thể</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Phân bố người học theo trình độ</h3>
            <Bar data={barChartData} options={chartOptions} />
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Tiến độ học tập theo tuần</h3>
            <Line data={lineChartData} options={chartOptions} />
          </Card>
        </div>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Xu hướng học tập trong tháng</h3>
          <Line
            data={{
              labels: Array.from({ length: 30 }, (_, i) => `Ngày ${i + 1}`),
              datasets: [
                {
                  label: "Số người học hoạt động",
                  data: Array.from({ length: 30 }, () => Math.floor(Math.random() * 50) + 20),
                  borderColor: "rgba(59, 130, 246, 1)",
                  backgroundColor: "rgba(59, 130, 246, 0.1)",
                  tension: 0.4,
                },
              ],
            }}
            options={chartOptions}
          />
        </Card>
      </div>
    </AdminLayout>
  )
}
