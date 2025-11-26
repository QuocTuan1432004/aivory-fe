"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Trash2, Lock, Unlock } from "lucide-react"
import { getAllUsers, deleteUser, type User } from "@/lib/storage"

export default function UserManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [users, setUsers] = useState<User[]>([])
  const [userStatuses, setUserStatuses] = useState<Record<number, "active" | "blocked">>({})

  useEffect(() => {
    const loadedUsers = getAllUsers()
    setUsers(loadedUsers)
    // Initialize all users as active
    const statuses: Record<number, "active" | "blocked"> = {}
    loadedUsers.forEach((user) => {
      statuses[user.id] = "active"
    })
    setUserStatuses(statuses)
  }, [])

  const handleBlockUser = (id: number) => {
    setUserStatuses((prev) => ({
      ...prev,
      [id]: prev[id] === "blocked" ? "active" : "blocked",
    }))
  }

  const handleDeleteUser = (id: number) => {
    deleteUser(id)
    setUsers((prev) => prev.filter((user) => user.id !== id))
  }

  const filteredUsers = users.filter(
    (user) =>
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-blue-900">Quản lý người dùng</h1>
        <p className="text-blue-700 mt-2">Xem, khóa, xóa tài khoản người dùng</p>
      </div>

      <Card className="p-6 border-blue-200">
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Input
              type="text"
              placeholder="Tìm kiếm theo tên hoặc email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-blue-200 pl-10"
            />
            <Search className="absolute left-3 top-3 w-5 h-5 text-blue-400" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-blue-200">
                <th className="text-left py-3 px-4 font-semibold text-blue-900">ID</th>
                <th className="text-left py-3 px-4 font-semibold text-blue-900">Tên</th>
                <th className="text-left py-3 px-4 font-semibold text-blue-900">Email</th>
                <th className="text-left py-3 px-4 font-semibold text-blue-900">Vai trò</th>
                <th className="text-left py-3 px-4 font-semibold text-blue-900">Cấp độ</th>
                <th className="text-left py-3 px-4 font-semibold text-blue-900">Ngày tham gia</th>
                <th className="text-left py-3 px-4 font-semibold text-blue-900">Trạng thái</th>
                <th className="text-left py-3 px-4 font-semibold text-blue-900">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-blue-100 hover:bg-blue-50">
                  <td className="py-3 px-4 text-blue-700">{user.id}</td>
                  <td className="py-3 px-4 text-blue-900 font-medium">{user.name}</td>
                  <td className="py-3 px-4 text-blue-700">{user.email}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        user.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {user.role === "admin" ? "Admin" : "User"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-blue-700 uppercase font-semibold">{user.level}</td>
                  <td className="py-3 px-4 text-blue-700">{new Date(user.created_at).toLocaleDateString("vi-VN")}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        userStatuses[user.id] === "active" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}
                    >
                      {userStatuses[user.id] === "active" ? "Hoạt động" : "Bị khóa"}
                    </span>
                  </td>
                  <td className="py-3 px-4 flex gap-2">
                    <Button
                      onClick={() => handleBlockUser(user.id)}
                      size="sm"
                      variant="outline"
                      className={`border-blue-200 ${
                        userStatuses[user.id] === "blocked"
                          ? "text-green-600 hover:bg-green-50"
                          : "text-red-600 hover:bg-red-50"
                      } bg-transparent`}
                    >
                      {userStatuses[user.id] === "blocked" ? (
                        <Unlock className="w-4 h-4" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      onClick={() => handleDeleteUser(user.id)}
                      size="sm"
                      variant="outline"
                      className="border-red-200 text-red-600 hover:bg-red-50 bg-transparent"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
