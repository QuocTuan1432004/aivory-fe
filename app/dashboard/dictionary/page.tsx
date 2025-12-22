"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard-layout";
import DictionarySearch from "@/components/dictionary-search";
import WordDetail from "@/components/word-detail";
import { getCurrentUser } from "@/lib/storage";

export default function DictionaryPage() {
  const [user, setUser] = useState<any>(null);
  const [selectedWord, setSelectedWord] = useState<any>(null);
  const [initialSearch, setInitialSearch] = useState<string>("");
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.push("/");
      return;
    }
    setUser(currentUser);

    // Get search query from URL
    const searchQuery = searchParams.get("search");
    if (searchQuery) {
      setInitialSearch(searchQuery);
    }
  }, [router, searchParams]);

  if (!user) return null;

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#003d82] to-[#667eea] bg-clip-text text-transparent">
            Từ điển thông minh
          </h1>
          <p className="text-gray-600 mt-2">
            Tra cứu từ vựng và nhận giải thích chi tiết từ AI
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <DictionarySearch
              onSelectWord={setSelectedWord}
              userId={user.id}
              initialSearch={initialSearch}
            />
          </div>
          <div className="lg:col-span-2">
            {selectedWord ? (
              <WordDetail word={selectedWord} userId={user.id} />
            ) : (
              <EmptyState />
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function EmptyState() {
  return (
    <div className="flex items-center justify-center h-96 bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl border-2 border-dashed border-purple-200">
      <div className="text-center">
        <p className="text-gray-700 text-lg font-medium">
          Chọn một từ để xem chi tiết
        </p>
        <p className="text-gray-600 text-sm mt-2">
          Nhập từ hoặc chọn từ danh sách gợi ý
        </p>
      </div>
    </div>
  );
}
