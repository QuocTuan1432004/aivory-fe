"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "@/components/admin-layout";
import {
  getCurrentUser,
  getAllUsers,
  getAllDictionaryWords,
  getAllTopics,
  getChatHistory,
} from "@/lib/storage";
import { Card } from "@/components/ui/card";
import { Users, BookOpen, Folder, Award, MessageSquare } from "lucide-react";

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const userData = getCurrentUser();
    if (!userData) {
      router.push("/");
      return;
    }
    if (userData?.role !== "admin") {
      router.push("/dashboard");
      return;
    }
    setUser(userData);
  }, [router]);

  if (!user) return null;

  return (
    <AdminLayout user={user}>
      <AdminOverview />
    </AdminLayout>
  );
}

function AdminOverview() {
  const users = getAllUsers();
  const dictionary = getAllDictionaryWords();
  const topics = getAllTopics();
  const chatHistory = getChatHistory();
  const totalChatMessages = chatHistory.length;

  const averageScore =
    users.length > 0
      ? Math.round(
          users.reduce((sum, u) => sum + (u.score || 0), 0) / users.length
        )
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard tổng hợp</h1>
        <p className="text-muted-foreground mt-2">
          Thống kê tổng thể về hệ thống học ngoại ngữ
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500 rounded-xl">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Số người học</p>
              <p className="text-2xl font-bold text-blue-700">{users.length}</p>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-500 rounded-xl">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Số từ</p>
              <p className="text-2xl font-bold text-purple-700">
                {dictionary.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-green-500 rounded-xl">
              <Folder className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Số chủ đề</p>
              <p className="text-2xl font-bold text-green-700">
                {topics.length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-cyan-50 to-cyan-100 border-cyan-200">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-cyan-500 rounded-xl">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Số câu chat</p>
              <p className="text-2xl font-bold text-cyan-700">
                {totalChatMessages}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-500 rounded-xl">
              <Award className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Điểm trung bình</p>
              <p className="text-2xl font-bold text-orange-700">
                {averageScore}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
