"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/dashboard-layout";
import {
  getCurrentUser,
  getUserStatistics,
  getUserPronunciation,
} from "@/lib/storage";
import { Card } from "@/components/ui/card";
import {
  BookMarked,
  MessageSquare,
  Mic,
  FileCheck,
  TrendingUp,
  FileText,
} from "lucide-react";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.push("/");
      return;
    }
    if (currentUser?.role === "admin") {
      router.push("/admin");
      return;
    }
    setUser(currentUser);

    const userStats = getUserStatistics(currentUser.id);
    setStats(userStats);

    const pronunciationHistory = getUserPronunciation(currentUser.id);
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
      });
    });

    const chartDataByDay = last7Days.map((day) => {
      const dayPractices = pronunciationHistory.filter((p) => {
        const practiceDate = new Date(p.created_at).toLocaleDateString(
          "vi-VN",
          { day: "2-digit", month: "2-digit" }
        );
        return practiceDate === day;
      });

      const avgScore =
        dayPractices.length > 0
          ? dayPractices.reduce((sum, p) => {
              const scoreMatch = p.feedback.match(/(\d+(\.\d+)?)\s*\/\s*10/);
              return sum + (scoreMatch ? Number.parseFloat(scoreMatch[1]) : 0);
            }, 0) / dayPractices.length
          : 0;

      return {
        date: day,
        score: Math.round(avgScore * 10) / 10,
        practices: dayPractices.length,
      };
    });

    setChartData(chartDataByDay);
  }, [router]);

  if (!user || !stats) return null;

  const maxScore = Math.max(...chartData.map((d) => d.score), 10);

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#003d82] to-[#667eea] bg-clip-text text-transparent">
            Xin chào, {user.name}!
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500 rounded-xl">
                <BookMarked className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Từ đã lưu</p>
                <p className="text-2xl font-bold text-blue-700">
                  {stats.totalSavedWords}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-500 rounded-xl">
                <Mic className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Luyện phát âm</p>
                <p className="text-2xl font-bold text-purple-700">
                  {stats.totalPronunciationPractice}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-500 rounded-xl">
                <FileCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Kiểm tra ngữ pháp
                </p>
                <p className="text-2xl font-bold text-green-700">
                  {stats.totalGrammarChecks}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-500 rounded-xl">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Số cuộc trò chuyện
                </p>
                <p className="text-2xl font-bold text-orange-700">
                  {stats.totalChats}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {stats.totalPronunciationPractice > 0 && (
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Tiến trình học tập (7 ngày qua)
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-7 gap-2">
                {chartData.map((data, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-2">
                    <div className="w-full h-48 bg-blue-100 rounded-lg relative flex items-end justify-center p-2">
                      <div
                        className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded transition-all"
                        style={{ height: `${(data.score / maxScore) * 100}%` }}
                      >
                        {data.score > 0 && (
                          <div className="text-white text-xs font-bold text-center pt-2">
                            {data.score}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-blue-700 font-medium text-center">
                      {data.date}
                    </div>
                    <div className="text-xs text-blue-600">
                      {data.practices} lần
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-4 border-t border-blue-200">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-blue-700">Điểm phát âm trung bình</span>
                  <span className="text-2xl font-bold text-blue-900">
                    {(
                      chartData.reduce((sum, d) => sum + d.score, 0) /
                        chartData.filter((d) => d.score > 0).length || 0
                    ).toFixed(1)}
                    /10
                  </span>
                </div>
              </div>
            </div>
          </Card>
        )}

        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Bắt đầu học</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <button
              onClick={() => router.push("/dashboard/chat")}
              className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl hover:scale-105 transition-transform"
            >
              <MessageSquare className="w-8 h-8 mx-auto mb-2" />
              <p className="font-semibold text-sm">Chat với AI</p>
            </button>
            <button
              onClick={() => router.push("/dashboard/dictionary")}
              className="p-4 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl hover:scale-105 transition-transform"
            >
              <BookMarked className="w-8 h-8 mx-auto mb-2" />
              <p className="font-semibold text-sm">Từ điển thông minh</p>
            </button>
            <button
              onClick={() => router.push("/dashboard/grammar")}
              className="p-4 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl hover:scale-105 transition-transform"
            >
              <FileCheck className="w-8 h-8 mx-auto mb-2" />
              <p className="font-semibold text-sm">Luyện ngữ pháp</p>
            </button>
            <button
              onClick={() => router.push("/dashboard/pronunciation")}
              className="p-4 bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-xl hover:scale-105 transition-transform"
            >
              <Mic className="w-8 h-8 mx-auto mb-2" />
              <p className="font-semibold text-sm">Luyện phát âm</p>
            </button>
            <button
              onClick={() => router.push("/dashboard/documents")}
              className="p-4 bg-gradient-to-br from-pink-500 to-pink-600 text-white rounded-xl hover:scale-105 transition-transform"
            >
              <FileText className="w-8 h-8 mx-auto mb-2" />
              <p className="font-semibold text-sm">Tài liệu RAG</p>
            </button>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Gợi ý hành động</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => router.push("/dashboard/topics")}
              className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl hover:scale-105 transition-transform text-left"
            >
              <BookMarked className="w-8 h-8 mb-2" />
              <p className="font-semibold">Tiếp tục học chủ đề gần nhất</p>
              <p className="text-xs text-blue-100 mt-1">
                Học tiếp từ vựng theo chủ đề
              </p>
            </button>
            <button
              onClick={() => router.push("/dashboard/pronunciation")}
              className="p-4 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl hover:scale-105 transition-transform text-left"
            >
              <Mic className="w-8 h-8 mb-2" />
              <p className="font-semibold">Luyện phát âm</p>
              <p className="text-xs text-green-100 mt-1">
                Cải thiện kỹ năng phát âm
              </p>
            </button>
            <button
              onClick={() => router.push("/dashboard/dictionary")}
              className="p-4 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl hover:scale-105 transition-transform text-left"
            >
              <BookMarked className="w-8 h-8 mb-2" />
              <p className="font-semibold">Tra từ mới</p>
              <p className="text-xs text-purple-100 mt-1">
                Khám phá từ vựng mới
              </p>
            </button>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
