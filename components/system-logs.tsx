"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Activity, Search, AlertCircle, CheckCircle } from "lucide-react"

interface SystemLog {
  id: string
  timestamp: string
  type: "login" | "error" | "chat" | "quiz" | "dictionary"
  user: string
  message: string
  severity: "info" | "warning" | "error"
}

export default function SystemLogs() {
  const [logs, setLogs] = useState<SystemLog[]>([])
  const [filteredLogs, setFilteredLogs] = useState<SystemLog[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [filterSeverity, setFilterSeverity] = useState("all")

  useEffect(() => {
    // Generate sample logs
    const sampleLogs: SystemLog[] = [
      {
        id: "1",
        timestamp: new Date().toISOString(),
        type: "login",
        user: "user@example.com",
        message: "Đăng nhập thành công",
        severity: "info",
      },
      {
        id: "2",
        timestamp: new Date(Date.now() - 300000).toISOString(),
        type: "chat",
        user: "user@example.com",
        message: "Bắt đầu phiên chat với AI",
        severity: "info",
      },
      {
        id: "3",
        timestamp: new Date(Date.now() - 600000).toISOString(),
        type: "error",
        user: "system",
        message: "Lỗi kết nối API AI - Timeout",
        severity: "error",
      },
      {
        id: "4",
        timestamp: new Date(Date.now() - 900000).toISOString(),
        type: "quiz",
        user: "user2@example.com",
        message: "Hoàn thành quiz Grammar - Điểm: 85/100",
        severity: "info",
      },
      {
        id: "5",
        timestamp: new Date(Date.now() - 1200000).toISOString(),
        type: "dictionary",
        user: "user@example.com",
        message: "Tra từ 'beautiful' và lưu vào danh sách",
        severity: "info",
      },
      {
        id: "6",
        timestamp: new Date(Date.now() - 1500000).toISOString(),
        type: "error",
        user: "user3@example.com",
        message: "Lỗi phát âm - Không thể ghi âm",
        severity: "warning",
      },
    ]
    setLogs(sampleLogs)
    setFilteredLogs(sampleLogs)
  }, [])

  useEffect(() => {
    let filtered = logs

    if (searchTerm) {
      filtered = filtered.filter(
        (log) =>
          log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.user.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (filterType !== "all") {
      filtered = filtered.filter((log) => log.type === filterType)
    }

    if (filterSeverity !== "all") {
      filtered = filtered.filter((log) => log.severity === filterSeverity)
    }

    setFilteredLogs(filtered)
  }, [searchTerm, filterType, filterSeverity, logs])

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "error":
        return <AlertCircle className="w-5 h-5 text-red-500" />
      case "warning":
        return <AlertCircle className="w-5 h-5 text-orange-500" />
      default:
        return <CheckCircle className="w-5 h-5 text-green-500" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "error":
        return "border-red-200 bg-red-50"
      case "warning":
        return "border-orange-200 bg-orange-50"
      default:
        return "border-green-200 bg-green-50"
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-[#003d82] to-purple-600 bg-clip-text text-transparent mb-2">
          Nhật ký hệ thống
        </h1>
        <p className="text-gray-600">Theo dõi hoạt động đăng nhập, lỗi AI và chat logs</p>
      </div>

      <Card className="p-6 bg-white/80 backdrop-blur-sm border-2 border-purple-100">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Tìm kiếm logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="Loại hoạt động" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả</SelectItem>
              <SelectItem value="login">Đăng nhập</SelectItem>
              <SelectItem value="chat">Chat</SelectItem>
              <SelectItem value="quiz">Quiz</SelectItem>
              <SelectItem value="dictionary">Từ điển</SelectItem>
              <SelectItem value="error">Lỗi</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterSeverity} onValueChange={setFilterSeverity}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="Mức độ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả</SelectItem>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="error">Error</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className={`p-4 rounded-xl border-2 transition-all hover:shadow-md ${getSeverityColor(log.severity)}`}
            >
              <div className="flex items-start gap-3">
                {getSeverityIcon(log.severity)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs px-2 py-1 bg-white rounded-full font-medium capitalize">{log.type}</span>
                    <span className="text-xs text-gray-500">{new Date(log.timestamp).toLocaleString("vi-VN")}</span>
                  </div>
                  <p className="font-medium text-gray-900 mb-1">{log.message}</p>
                  <p className="text-sm text-gray-600">User: {log.user}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredLogs.length === 0 && (
          <div className="text-center py-12">
            <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Không tìm thấy logs phù hợp</p>
          </div>
        )}
      </Card>
    </div>
  )
}
