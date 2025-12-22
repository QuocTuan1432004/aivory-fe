"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, BookmarkPlus, Languages } from "lucide-react";
import {
  getUserSavedWords,
  addSavedWord,
  removeSavedWord,
} from "@/lib/storage";

interface DictionarySearchProps {
  onSelectWord: (word: any) => void;
  userId: string;
  initialSearch?: string;
}

type DictionaryMode = "ev" | "ve"; // English-Vietnamese or Vietnamese-English

export default function DictionarySearch({
  onSelectWord,
  userId,
  initialSearch,
}: DictionarySearchProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [mode, setMode] = useState<DictionaryMode>("ev");
  const [savedWords, setSavedWords] = useState<
    Array<{ id: number; word: string }>
  >([]);

  useEffect(() => {
    loadSavedWords();
  }, [userId]);

  useEffect(() => {
    if (initialSearch) {
      setSearchTerm(initialSearch);
      // Auto-trigger search
      performSearch(initialSearch);
    }
  }, [initialSearch]);

  const loadSavedWords = () => {
    const words = getUserSavedWords(Number(userId));
    setSavedWords(words.map((w) => ({ id: w.id, word: `Word ${w.word_id}` })));
  };

  const performSearch = async (term: string) => {
    if (!term.trim()) return;

    try {
      const { api } = await import("@/lib/api");
      const response = await api.dictionary.search(term.toLowerCase());

      // Check if response has words array
      if (
        response &&
        response.words &&
        Array.isArray(response.words) &&
        response.words.length > 0
      ) {
        const firstWord = response.words[0];
        onSelectWord({
          ...firstWord,
          isSearched: true,
        });
      }
      // Check if response itself is an array
      else if (Array.isArray(response) && response.length > 0) {
        const firstWord = response[0];
        onSelectWord({
          ...firstWord,
          isSearched: true,
        });
      }
      // Check if response is the word object itself
      else if (response && response.word) {
        onSelectWord({
          ...response,
          isSearched: true,
        });
      } else {
        onSelectWord({
          word: term.toLowerCase(),
          vi_word: "Không tìm thấy từ này trong từ điển",
          meaning: "",
          isSearched: true,
        });
      }
    } catch (error: any) {
      console.error("Dictionary search error:", error);

      // Check if it's a 404 (word not found) or other error
      const errorMessage = error.message || "";

      if (errorMessage.includes("404") || errorMessage.includes("not found")) {
        onSelectWord({
          word: term.toLowerCase(),
          vi_word: "Từ này chưa có trong từ điển",
          meaning: "",
          isSearched: true,
        });
      } else if (
        errorMessage.includes("Failed to fetch") ||
        errorMessage.includes("NetworkError")
      ) {
        onSelectWord({
          word: term.toLowerCase(),
          vi_word:
            "⚠️ Không thể kết nối với server. Vui lòng kiểm tra backend đang chạy tại http://localhost:8000",
          meaning: "",
          isSearched: true,
        });
      } else {
        onSelectWord({
          word: term.toLowerCase(),
          vi_word: `❌ Lỗi: ${errorMessage || "Không thể tìm kiếm từ"}`,
          meaning: "",
          isSearched: true,
        });
      }
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await performSearch(searchTerm);
  };

  const toggleMode = () => {
    setMode((prev) => (prev === "ev" ? "ve" : "ev"));
    setSearchTerm(""); // Clear search when switching mode
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 bg-white border-purple-200 shadow-lg">
        {/* Mode Toggle */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Languages className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-medium text-gray-700">
              Dictionary Mode:
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={mode === "ev" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                if (mode !== "ev") toggleMode();
              }}
              className={
                mode === "ev"
                  ? "bg-gradient-to-r from-[#667eea] to-[#764ba2]"
                  : ""
              }
            >
              eng → 🇻🇳
            </Button>
            <Button
              type="button"
              variant={mode === "ve" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                if (mode !== "ve") toggleMode();
              }}
              className={
                mode === "ve"
                  ? "bg-gradient-to-r from-[#667eea] to-[#764ba2]"
                  : ""
              }
            >
              🇻🇳 → eng
            </Button>
          </div>
        </div>

        <form onSubmit={handleSearch} className="space-y-3">
          <div className="relative">
            <Input
              type="text"
              placeholder={
                mode === "ev" ? "Nhập từ tiếng Anh..." : "Nhập từ tiếng Việt..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-purple-200 pl-10 focus:border-purple-400"
            />
            <Search className="absolute left-3 top-3 w-5 h-5 text-purple-400" />
          </div>
          <Button
            type="submit"
            className="w-full bg-gradient-to-r from-[#667eea] to-[#764ba2] hover:opacity-90"
          >
            Tìm kiếm
          </Button>
        </form>
      </Card>

      {savedWords.length > 0 && (
        <Card className="p-4 bg-white border-yellow-200 shadow-lg">
          <h3 className="font-semibold text-gray-900 mb-3">
            Từ đã lưu ({savedWords.length})
          </h3>
          <div className="space-y-2">
            {savedWords.map((item) => (
              <button
                key={item.id}
                onClick={() =>
                  onSelectWord({ word: item.word, isSearched: false })
                }
                className="w-full p-2 text-left rounded-lg hover:bg-yellow-50 transition-colors border border-yellow-200 text-gray-900 font-medium"
              >
                {item.word}
              </button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
