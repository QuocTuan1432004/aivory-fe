"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import AdminLayout from "@/components/admin-layout"
import { getCurrentUser, getAllUsers } from "@/lib/storage"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Trash2, Shield, User } from "lucide-react"

export default function UsersManagementPage() {
  const [user, setUser] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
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
    const loadedUsers = getAllUsers().map((u) => ({
      ...u,
      status: u.status || "active",
    }))
    setUsers(loadedUsers)
  }, [router])

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleToggleLock = (userId: string) => {
    const updatedUsers = users.map((u) =>
      u.id === userId ? { ...u, status: u.status === "active" ? "locked" : "active" } : u,
    )
    setUsers(updatedUsers)
    localStorage.setItem("language_learning_users", JSON.stringify(updatedUsers))
  }

  const handleDelete = (userId: string) => {
    if (confirm("Bạn có chắc muốn xóa người dùng này?")) {
      const updatedUsers = users.filter((u) => u.id !== userId)
      setUsers(updatedUsers)
      localStorage.setItem("language_learning_users", JSON.stringify(updatedUsers))
    }
  }

  if (!user) return null

  return (
    <AdminLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Quản lý người dùng</h1>
          <p className="text-muted-foreground mt-2">Danh sách, quyền, ngày tạo và xóa người dùng</p>
        </div>

        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm người dùng..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Quyền</TableHead>
                  <TableHead>Trình độ</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Ngày tạo</TableHead>
                  <TableHead className="text-right">Hành động</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {u.role === "admin" ? (
                          <>
                            <Shield className="w-4 h-4 text-purple-600" />
                            <span className="text-purple-600 font-medium">Admin</span>
                          </>
                        ) : (
                          <>
                            <User className="w-4 h-4 text-blue-600" />
                            <span className="text-blue-600 font-medium">User</span>
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{u.level}</TableCell>
                    <TableCell>
                      {u.status === "active" ? (
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                          Hoạt động
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium">Khóa</span>
                      )}
                    </TableCell>
                    <TableCell>{u.createdAt ? new Date(u.createdAt).toLocaleDateString("vi-VN") : "N/A"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleToggleLock(u.id)}
                          className={
                            u.status === "active"
                              ? "text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                              : "text-green-600 hover:text-green-700 hover:bg-green-50"
                          }
                          title={u.status === "active" ? "Khóa tài khoản" : "Mở khóa tài khoản"}
                        >
                          {u.status === "active" ? "🔒" : "🔓"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(u.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">Không tìm thấy người dùng nào</div>
          )}
        </Card>
      </div>
    </AdminLayout>
  )
}
