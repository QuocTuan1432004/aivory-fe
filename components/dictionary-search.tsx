"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, BookmarkPlus } from "lucide-react"
import { getUserSavedWords, addSavedWord, removeSavedWord } from "@/lib/storage"

const commonWords = [
  { word: "beautiful", meaning: "đẹp", cefrLevel: "A2" },
  { word: "important", meaning: "quan trọng", cefrLevel: "A2" },
  { word: "understand", meaning: "hiểu", cefrLevel: "A1" },
  { word: "experience", meaning: "kinh nghiệm", cefrLevel: "B1" },
  { word: "develop", meaning: "phát triển", cefrLevel: "B2" },
  { word: "community", meaning: "cộng đồng", cefrLevel: "B1" },
  { word: "technology", meaning: "công nghệ", cefrLevel: "B2" },
  { word: "challenge", meaning: "thách thức", cefrLevel: "B2" },
]

interface DictionarySearchProps {
  onSelectWord: (word: any) => void
  userId: string
}

export default function DictionarySearch({ onSelectWord, userId }: DictionarySearchProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [savedWords, setSavedWords] = useState<Array<{ id: number; word: string }>>([])

  useEffect(() => {
    loadSavedWords()
  }, [userId])

  const loadSavedWords = () => {
    const words = getUserSavedWords(Number(userId))
    setSavedWords(words.map((w) => ({ id: w.id, word: `Word ${w.word_id}` })))
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      onSelectWord({
        word: searchTerm.toLowerCase(),
        meaning: "Đang tải...",
        isSearched: true,
      })
    }
  }

  const handleSelectWord = (word: string, cefrLevel?: string) => {
    const wordData = commonWords.find((w) => w.word === word)
    onSelectWord({
      word,
      meaning: wordData?.meaning,
      cefrLevel: cefrLevel || wordData?.cefrLevel || "A1",
      isSearched: false,
    })
  }

  const toggleSaveWord = (word: string, cefrLevel: string) => {
    const existing = savedWords.find((w) => w.word === word)
    if (existing) {
      removeSavedWord(existing.id)
    } else {
      addSavedWord({
        user_id: Number(userId),
        word_id: Date.now(), // Temporary ID for demo
        topic_id: undefined,
      })
    }
    loadSavedWords()
  }

  const isSaved = (word: string) => savedWords.some((w) => w.word === word)

  return (
    <div className="space-y-4">
      <Card className="p-4 bg-white border-purple-200 shadow-lg">
        <form onSubmit={handleSearch} className="space-y-3">
          <div className="relative">
            <Input
              type="text"
              placeholder="Nhập từ tiếng Anh..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border-purple-200 pl-10 focus:border-purple-400"
            />
            <Search className="absolute left-3 top-3 w-5 h-5 text-purple-400" />
          </div>
          <Button type="submit" className="w-full bg-gradient-to-r from-[#667eea] to-[#764ba2] hover:opacity-90">
            Tìm kiếm
          </Button>
        </form>
      </Card>

      <Card className="p-4 bg-white border-purple-200 shadow-lg">
        <h3 className="font-semibold text-gray-900 mb-3">Từ phổ biến</h3>
        <div className="space-y-2">
          {commonWords.map((item) => (
            <button
              key={item.word}
              onClick={() => handleSelectWord(item.word, item.cefrLevel)}
              className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-purple-50 transition-colors text-left border border-purple-100"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-gray-900">{item.word}</p>
                  <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full font-semibold">
                    {item.cefrLevel}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{item.meaning}</p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  toggleSaveWord(item.word, item.cefrLevel)
                }}
                className={`p-2 rounded ${isSaved(item.word) ? "bg-yellow-100 text-yellow-600" : "bg-purple-100 text-purple-600"}`}
              >
                <BookmarkPlus className="w-4 h-4" />
              </button>
            </button>
          ))}
        </div>
      </Card>

      {savedWords.length > 0 && (
        <Card className="p-4 bg-white border-yellow-200 shadow-lg">
          <h3 className="font-semibold text-gray-900 mb-3">Từ đã lưu ({savedWords.length})</h3>
          <div className="space-y-2">
            {savedWords.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSelectWord(item.word)}
                className="w-full p-2 text-left rounded-lg hover:bg-yellow-50 transition-colors border border-yellow-200 text-gray-900 font-medium"
              >
                {item.word}
              </button>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
