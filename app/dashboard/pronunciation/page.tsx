"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import { getCurrentUser } from "@/lib/storage"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Mic, Square, Volume2, Play, Award } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

type Topic = {
  id: string
  name: string
  icon: string
  wordCount: number
}

type Word = {
  id: string
  word: string
  phonetic: string
  topicId: string
}

type PracticeHistory = {
  id: string
  word: string
  topic: string
  score: number
  date: string
  audioUrl?: string
}

export default function PronunciationPage() {
  const [user, setUser] = useState<any>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [score, setScore] = useState<number | null>(null)
  const [feedback, setFeedback] = useState("")
  const router = useRouter()

  const [topics, setTopics] = useState<Topic[]>([
    { id: "1", name: "Animals", icon: "🐶", wordCount: 25 },
    { id: "2", name: "Food & Drinks", icon: "🍔", wordCount: 30 },
    { id: "3", name: "Travel", icon: "✈️", wordCount: 20 },
    { id: "4", name: "Technology", icon: "💻", wordCount: 18 },
    { id: "5", name: "Sports", icon: "⚽", wordCount: 15 },
  ])

  const [words, setWords] = useState<Word[]>([
    { id: "1", word: "cat", phonetic: "/kæt/", topicId: "1" },
    { id: "2", word: "dog", phonetic: "/dɔɡ/", topicId: "1" },
    { id: "3", word: "bird", phonetic: "/bɜːrd/", topicId: "1" },
    { id: "4", word: "fish", phonetic: "/fɪʃ/", topicId: "1" },
  ])

  const [history, setHistory] = useState<PracticeHistory[]>([
    { id: "1", word: "cat", topic: "Animals", score: 92, date: "10/11/2025" },
    { id: "2", word: "dog", topic: "Animals", score: 85, date: "09/11/2025" },
    { id: "3", word: "bird", topic: "Animals", score: 88, date: "08/11/2025" },
  ])

  const [selectedTopic, setSelectedTopic] = useState<string>("1")
  const [selectedWord, setSelectedWord] = useState<Word | null>(null)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)

  useEffect(() => {
    const userData = getCurrentUser()
    if (!userData) {
      router.push("/")
      return
    }
    setUser(userData)
  }, [router])

  const filteredWords = words.filter((word) => word.topicId === selectedTopic)

  const startRecording = async () => {
    if (!selectedWord) return

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder

      const audioChunks: BlobPart[] = []
      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data)
      }

      mediaRecorder.onstop = () => {
        // Simulate AI scoring
        const mockScore = Math.floor(Math.random() * 30) + 70
        setScore(mockScore)

        // Generate feedback based on score
        let feedbackText = ""
        if (mockScore >= 90) {
          feedbackText = "Xuất sắc! Phát âm rất chuẩn."
        } else if (mockScore >= 80) {
          feedbackText = "Tốt! Âm thanh khá rõ ràng."
        } else {
          feedbackText = `Âm /${selectedWord.phonetic.slice(1, -1).split("")[1]}/ hơi thiếu độ mở.`
        }
        setFeedback(feedbackText)

        // Add to history
        const newHistory: PracticeHistory = {
          id: Date.now().toString(),
          word: selectedWord.word,
          topic: topics.find((t) => t.id === selectedTopic)?.name || "",
          score: mockScore,
          date: new Date().toLocaleDateString("vi-VN"),
        }
        setHistory([newHistory, ...history])

        stream.getTracks().forEach((track) => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (error) {
      console.error("Error accessing microphone:", error)
      alert("Không thể truy cập microphone. Vui lòng cho phép quyền truy cập.")
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const playStandardAudio = (word: string) => {
    const utterance = new SpeechSynthesisUtterance(word)
    utterance.lang = "en-US"
    speechSynthesis.speak(utterance)
  }

  const selectWordForPractice = (word: Word) => {
    setSelectedWord(word)
    setScore(null)
    setFeedback("")
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600"
    if (score >= 75) return "text-blue-600"
    return "text-yellow-600"
  }

  if (!user) return null

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Luyện phát âm</h1>
          <p className="text-muted-foreground mt-2">Chọn chủ đề và từ để luyện tập</p>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Column 1: Topics Sidebar */}
          <Card className="col-span-12 lg:col-span-3 p-4">
            <h3 className="font-semibold mb-4">Chủ đề đã lưu</h3>
            <ScrollArea className="h-[500px]">
              <div className="space-y-2">
                {topics.map((topic) => (
                  <button
                    key={topic.id}
                    onClick={() => setSelectedTopic(topic.id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedTopic === topic.id ? "bg-blue-500 text-white" : "bg-gray-50 hover:bg-gray-100"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{topic.icon}</span>
                      <div className="flex-1">
                        <div className="font-medium">{topic.name}</div>
                        <div
                          className={`text-xs ${selectedTopic === topic.id ? "text-blue-100" : "text-muted-foreground"}`}
                        >
                          {topic.wordCount} từ
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </Card>

          {/* Column 2: Words List */}
          <Card className="col-span-12 lg:col-span-4 p-4">
            <h3 className="font-semibold mb-4">Danh sách từ</h3>
            <ScrollArea className="h-[500px]">
              <div className="space-y-3">
                {filteredWords.map((word) => (
                  <div
                    key={word.id}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      selectedWord?.id === word.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 bg-white hover:border-blue-300"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="font-semibold text-lg">{word.word}</div>
                        <div className="text-sm text-muted-foreground">{word.phonetic}</div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => playStandardAudio(word.word)}
                        className="hover:bg-blue-100"
                      >
                        <Volume2 className="w-4 h-4 text-blue-600" />
                      </Button>
                    </div>
                    <Button
                      onClick={() => selectWordForPractice(word)}
                      size="sm"
                      className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                    >
                      <Mic className="w-4 h-4 mr-2" />
                      Luyện phát âm
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </Card>

          {/* Column 3: Recording & Evaluation Area */}
          <Card className="col-span-12 lg:col-span-5 p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Award className="w-5 h-5" />
              Ghi âm & Đánh giá
            </h3>

            {selectedWord ? (
              <div className="space-y-6">
                {/* Current word display */}
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-4 rounded-xl border-2 border-blue-200">
                  <p className="text-sm font-medium text-muted-foreground mb-1">Từ đang luyện:</p>
                  <p className="text-2xl font-bold text-blue-900">{selectedWord.word}</p>
                  <p className="text-lg text-muted-foreground">{selectedWord.phonetic}</p>
                </div>

                {/* Recording button */}
                <div className="flex flex-col items-center gap-4 py-6">
                  <div
                    className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg transition-all ${
                      isRecording ? "bg-red-500 animate-pulse" : "bg-gradient-to-br from-blue-500 to-purple-500"
                    }`}
                  >
                    {isRecording ? (
                      <Square className="w-10 h-10 text-white fill-white" />
                    ) : (
                      <Mic className="w-10 h-10 text-white" />
                    )}
                  </div>

                  {isRecording ? (
                    <Button onClick={stopRecording} size="lg" className="bg-red-500 hover:bg-red-600 text-white">
                      <Square className="w-5 h-5 mr-2" />
                      Dừng ghi âm
                    </Button>
                  ) : (
                    <Button onClick={startRecording} size="lg" className="bg-blue-500 hover:bg-blue-600 text-white">
                      <Mic className="w-5 h-5 mr-2" />
                      Bắt đầu ghi âm
                    </Button>
                  )}
                </div>

                {/* Score display */}
                {score !== null && (
                  <div className="space-y-4">
                    <div className="text-center p-6 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <Award className="w-6 h-6 text-green-600" />
                        <span className="text-sm font-medium text-muted-foreground">Điểm:</span>
                      </div>
                      <div className={`text-5xl font-bold ${getScoreColor(score)}`}>{score}/100</div>
                      <div className="mt-3 p-3 bg-white rounded-lg">
                        <p className="text-sm text-muted-foreground mb-1">Nhận xét:</p>
                        <p className="text-sm font-medium">{feedback}</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1 bg-transparent"
                        onClick={() => playStandardAudio(selectedWord.word)}
                      >
                        <Volume2 className="w-4 h-4 mr-2" />
                        Nghe lại
                      </Button>
                      <Button
                        className="flex-1 bg-blue-500 hover:bg-blue-600"
                        onClick={() => {
                          setScore(null)
                          setFeedback("")
                        }}
                      >
                        Thử lại
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-20 text-muted-foreground">
                <Mic className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p>Chọn một từ để bắt đầu luyện tập</p>
              </div>
            )}
          </Card>
        </div>

        <Card className="p-6">
          <h3 className="font-semibold mb-4">Lịch sử luyện tập</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Từ</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Chủ đề</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Điểm</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Ngày</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Nghe lại</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{item.word}</td>
                    <td className="py-3 px-4">{item.topic}</td>
                    <td className="py-3 px-4">
                      <span className={`font-semibold ${getScoreColor(item.score)}`}>{item.score}</span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{item.date}</td>
                    <td className="py-3 px-4">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => playStandardAudio(item.word)}
                        className="hover:bg-blue-100"
                      >
                        <Play className="w-4 h-4 text-blue-600" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}
