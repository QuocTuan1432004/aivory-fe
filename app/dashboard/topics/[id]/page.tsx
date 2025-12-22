"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/storage";
import api, { type SavedWord } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Trash2, Search, BookOpen, Plus } from "lucide-react";
import Link from "next/link";

export default function TopicDetailPage() {
  const [user, setUser] = useState<any>(null);
  const [topicName, setTopicName] = useState<string>("");
  const [words, setWords] = useState<SavedWord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const topicId = Number(params.id);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.push("/");
      return;
    }
    setUser(currentUser);
    loadTopicData();
  }, [router, topicId]);

  const loadTopicData = async () => {
    try {
      setLoading(true);
      // Get all topics to find the name of current topic
      const topics = await api.topics.list();
      const currentTopic = topics.find((t) => t.id === topicId);

      if (!currentTopic) {
        toast({
          title: "Lỗi",
          description: "Không tìm thấy chủ đề",
          variant: "destructive",
        });
        router.push("/dashboard/topics");
        return;
      }

      setTopicName(currentTopic.name);

      // Get words in this topic
      const wordsData = await api.topics.listWordsInTopic(topicId);
      setWords(wordsData.words || []);
    } catch (error) {
      console.error("Failed to load topic data:", error);
      toast({
        title: "Lỗi",
        description: "Không thể tải dữ liệu chủ đề",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteWord = async (savedWordId: number) => {
    if (!confirm("Bạn có chắc muốn xóa từ này khỏi chủ đề?")) return;

    try {
      await api.topics.deleteSavedWord(savedWordId);
      toast({
        title: "Thành công",
        description: "Đã xóa từ khỏi chủ đề",
      });
      loadTopicData();
    } catch (error: any) {
      console.error("Failed to delete word:", error);
      toast({
        title: "Lỗi",
        description: error.message || "Không thể xóa từ",
        variant: "destructive",
      });
    }
  };

  const filteredWords = words.filter((word) =>
    word.word.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!user) return null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard/topics">
              <Button variant="outline" size="icon">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
                {topicName}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {words.length} từ đã lưu
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <Card className="p-4 bg-gradient-to-r from-blue-50 to-white border-blue-200">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm từ..."
                className="pl-10 border-blue-300 focus:border-blue-500"
              />
            </div>
            <Link href="/dashboard/dictionary">
              <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
                <Plus className="w-4 h-4 mr-2" />
                Thêm từ mới
              </Button>
            </Link>
          </div>
        </Card>

        {/* Words List */}
        <div className="grid gap-4">
          {loading ? (
            <Card className="p-8 text-center text-gray-500">
              <div className="animate-pulse">Đang tải...</div>
            </Card>
          ) : filteredWords.length === 0 ? (
            <Card className="p-8 text-center">
              <BookOpen className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600">
                {searchQuery
                  ? "Không tìm thấy từ nào phù hợp"
                  : "Chưa có từ nào trong chủ đề này"}
              </p>
              {!searchQuery && (
                <Link href="/dashboard/dictionary">
                  <Button className="mt-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
                    <Plus className="w-4 h-4 mr-2" />
                    Thêm từ đầu tiên
                  </Button>
                </Link>
              )}
            </Card>
          ) : (
            filteredWords.map((savedWord) => (
              <Card
                key={savedWord.id}
                className="p-5 border-l-4 border-l-blue-500 hover:shadow-lg transition-all group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-blue-900">
                        {savedWord.word}
                      </h3>
                      <Badge
                        variant="outline"
                        className="text-xs text-gray-600"
                      >
                        Đã lưu:{" "}
                        {new Date(savedWord.saved_at).toLocaleDateString(
                          "vi-VN"
                        )}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">
                      Nhấn vào từ điển để xem chi tiết nghĩa và ví dụ
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/dashboard/dictionary?search=${savedWord.word}`}
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-blue-300 text-blue-700 hover:bg-blue-50"
                      >
                        <BookOpen className="w-4 h-4 mr-2" />
                        Xem từ điển
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteWord(savedWord.id)}
                      className="border-red-300 text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
