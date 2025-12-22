"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "@/components/admin-layout";
import { getCurrentUser } from "@/lib/storage";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Trash2, Shield, User } from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface UserData {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  level?: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  avatar?: string;
  created_at: string;
  is_locked?: boolean;
}

export default function UsersManagementPage() {
  const [user, setUser] = useState<any>(null);
  const [users, setUsers] = useState<UserData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const userData = getCurrentUser();
    if (!userData) {
      router.push("/");
      return;
    }
    if (userData.role !== "admin") {
      router.push("/dashboard");
      return;
    }
    setUser(userData);
    loadUsers();
  }, [router]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const usersData = await api.auth.admin.listUsers();
      setUsers(Array.isArray(usersData) ? usersData : []);
    } catch (error) {
      console.error("Failed to load users:", error);
      toast({
        title: "Lỗi",
        description: "Không thể tải danh sách người dùng",
        variant: "destructive",
      });
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const filteredUsers = users.filter(
    (u) =>
      (u.name && u.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (u.email && u.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleToggleLock = async (userId: number, isLocked: boolean) => {
    try {
      if (isLocked) {
        await api.auth.admin.unlockUser(userId);
        toast({
          title: "Thành công",
          description: "Đã mở khóa tài khoản",
        });
      } else {
        await api.auth.admin.lockUser(userId);
        toast({
          title: "Thành công",
          description: "Đã khóa tài khoản",
        });
      }
      loadUsers();
    } catch (error) {
      console.error("Failed to toggle lock:", error);
      toast({
        title: "Lỗi",
        description: "Không thể thay đổi trạng thái tài khoản",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (userId: number) => {
    if (confirm("Bạn có chắc muốn xóa người dùng này?")) {
      try {
        await api.auth.admin.deleteUser(userId);
        toast({
          title: "Thành công",
          description: "Đã xóa người dùng",
        });
        loadUsers();
      } catch (error) {
        console.error("Failed to delete user:", error);
        toast({
          title: "Lỗi",
          description: "Không thể xóa người dùng",
          variant: "destructive",
        });
      }
    }
  };

  if (!user) return null;

  return (
    <AdminLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Quản lý người dùng</h1>
          <p className="text-muted-foreground mt-2">
            Danh sách, quyền, ngày tạo và xóa người dùng
          </p>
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
            <Button onClick={loadUsers} variant="outline">
              Làm mới
            </Button>
          </div>

          {loading ? (
            <div className="text-center py-12 text-muted-foreground">
              Đang tải...
            </div>
          ) : (
            <>
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Tên</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Quyền</TableHead>
                      <TableHead>Trạng thái</TableHead>
                      <TableHead>Ngày tạo</TableHead>
                      <TableHead className="text-right">Hành động</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.id}</TableCell>
                        <TableCell>{u.name}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {u.role === "admin" ? (
                              <>
                                <Shield className="w-4 h-4 text-purple-600" />
                                <span className="text-purple-600 font-medium">
                                  Admin
                                </span>
                              </>
                            ) : (
                              <>
                                <User className="w-4 h-4 text-blue-600" />
                                <span className="text-blue-600 font-medium">
                                  User
                                </span>
                              </>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {u.is_locked ? (
                            <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-medium">
                              Khóa
                            </span>
                          ) : (
                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">
                              Hoạt động
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {new Date(u.created_at).toLocaleDateString("vi-VN")}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                handleToggleLock(u.id, u.is_locked || false)
                              }
                              className={
                                u.is_locked
                                  ? "text-green-600 hover:text-green-700 hover:bg-green-50"
                                  : "text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                              }
                              title={
                                u.is_locked
                                  ? "Mở khóa tài khoản"
                                  : "Khóa tài khoản"
                              }
                            >
                              {u.is_locked ? "🔓" : "🔒"}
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
                <div className="text-center py-12 text-muted-foreground">
                  Không tìm thấy người dùng nào
                </div>
              )}
            </>
          )}
        </Card>
      </div>
    </AdminLayout>
  );
}
