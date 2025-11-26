"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  getCurrentUser,
  getAllTopics,
  getUserSavedWords,
  getAllDictionaryWords,
  removeSavedWord,
  type Topic,
  type SavedWord,
  type DictionaryWord,
} from "@/lib/storage"
import { ArrowLeft, Trash2, Volume2, BookOpen } from "lucide-react"

export default function TopicDetailPage() {
  const [user, setUser] = useState<any>(null)
  const [topic, setTopic] = useState<Topic | null>(null)
  const [words, setWords] = useState<
    Array<{
      savedWord: SavedWord
      dictWord: DictionaryWord
    }>
  >([])
  const router = useRouter()
  const params = useParams()
  const topicId = Number.parseInt(params.id as string)

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.push("/")
      return
    }
    setUser(currentUser)

    // Get topic
    const topics = getAllTopics()
    const foundTopic = topics.find((t) => t.id === topicId)
    setTopic(foundTopic || null)

    // Get words in this topic
    const savedWords = getUserSavedWords(currentUser.id)
    const dictionaryWords = getAllDictionaryWords()
    const topicWords = savedWords
      .filter((sw) => sw.topic_id === topicId)
      .map((sw) => {
        const dictWord = dictionaryWords.find((dw) => dw.id === sw.word_id)
        return { savedWord: sw, dictWord: dictWord! }
      })
      .filter((item) => item.dictWord)

    setWords(topicWords)
  }, [router, topicId])

  const handleRemoveWord = (savedWordId: number) => {
    if (confirm("Bạn có chắc muốn xóa từ này khỏi chủ đề?")) {
      removeSavedWord(savedWordId)
      setWords(words.filter((w) => w.savedWord.id !== savedWordId))
    }
  }

  const handlePlayAudio = (word: string) => {
    const utterance = new SpeechSynthesisUtterance(word)
    utterance.lang = "en-US"
    window.speechSynthesis.speak(utterance)
  }

  if (!user || !topic) return null

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.push("/dashboard/topics")} className="hover:bg-blue-100">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Quay lại
          </Button>
        </div>

        {/* Topic Info */}
        <Card className="p-6 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center gap-4">
            {topic.icon && <div className="text-5xl">{topic.icon}</div>}
            {!topic.icon && (
              <div className="p-4 bg-blue-200 rounded-xl">
                <BookOpen className="w-8 h-8 text-blue-700" />
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold text-blue-900">{topic.name}</h1>
              <p className="text-blue-700 mt-1">{topic.description}</p>
              <p className="text-sm text-blue-600 mt-2">{words.length} từ đã lưu</p>
            </div>
          </div>
        </Card>

        {/* Words List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-blue-900">Danh sách từ vựng</h2>

          {words.length === 0 ? (
            <Card className="p-12 border-blue-200">
              <div className="text-center">
                <BookOpen className="w-16 h-16 text-blue-300 mx-auto mb-4" />
                <p className="text-blue-700 font-medium">Chưa có từ nào trong chủ đề này</p>
                <p className="text-blue-600 text-sm mt-2">Hãy thêm từ từ trang Từ điển</p>
              </div>
            </Card>
          ) : (
            <div className="grid gap-4">
              {words.map(({ savedWord, dictWord }) => (
                <Card
                  key={savedWord.id}
                  className="p-6 border-blue-200 hover:border-blue-400 transition-all hover:shadow-lg"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-3">
                      {/* Word and pronunciation */}
                      <div className="flex items-center gap-3">
                        <h3 className="text-2xl font-bold text-blue-900">{dictWord.word}</h3>
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-bold">
                          {dictWord.cefr_level}
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handlePlayAudio(dictWord.word)}
                          className="hover:bg-blue-100"
                        >
                          <Volume2 className="w-4 h-4 text-blue-600" />
                        </Button>
                      </div>

                      {/* Pronunciation and part of speech */}
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-blue-600 font-mono">{dictWord.pronunciation}</span>
                        <span className="text-blue-500 italic">{dictWord.part_of_speech}</span>
                      </div>

                      {/* Meaning */}
                      <div>
                        <span className="font-semibold text-blue-900">Nghĩa: </span>
                        <span className="text-blue-800">{dictWord.meaning_vi}</span>
                      </div>

                      {/* Example */}
                      <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                        <p className="text-blue-900 italic">"{dictWord.example}"</p>
                      </div>

                      {/* Added date */}
                      <div className="text-xs text-blue-600">
                        Đã lưu: {new Date(savedWord.added_at).toLocaleDateString("vi-VN")}
                      </div>
                    </div>

                    {/* Remove button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveWord(savedWord.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
