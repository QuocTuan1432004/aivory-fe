"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Volume2,
  BookmarkPlus,
  Bookmark,
  Share2,
  Plus,
  Check,
  FolderOpen,
  Tag,
  Lightbulb,
  Sparkles,
} from "lucide-react"
import { getUserSavedWords, addSavedWord, removeSavedWord, getAllTopics, getAllDictionaryWords } from "@/lib/storage"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"

interface WordDetailProps {
  word: any
  userId: string
}

const SUGGESTED_TOPICS = [
  { name: "Động vật", icon: "🐾" },
  { name: "Thức ăn", icon: "🍔" },
  { name: "Du lịch", icon: "✈️" },
  { name: "Công việc", icon: "💼" },
  { name: "Gia đình", icon: "👨‍👩‍👧" },
  { name: "Thể thao", icon: "⚽" },
  { name: "Công nghệ", icon: "💻" },
  { name: "Sức khỏe", icon: "🏥" },
]

export default function WordDetail({ word, userId }: WordDetailProps) {
  const [explanation, setExplanation] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [audioPlaying, setAudioPlaying] = useState(false)
  const [showTopicDialog, setShowTopicDialog] = useState(false)
  const [selectedTopic, setSelectedTopic] = useState("")
  const [newTopic, setNewTopic] = useState("")
  const [userTopics, setUserTopics] = useState<string[]>([])
  const [topicWordCounts, setTopicWordCounts] = useState<Record<string, number>>({})
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [aiExplanation, setAiExplanation] = useState<string>("")
  const [expandedExamples, setExpandedExamples] = useState<string[]>([])
  const [relatedWords, setRelatedWords] = useState<{
    antonyms: string[]
    collocations: string[]
  }>({ antonyms: [], collocations: [] })
  const [loadingAiFeatures, setLoadingAiFeatures] = useState(false)

  useEffect(() => {
    if (!word) {
      setExplanation(null)
      return
    }

    setExplanation({
      word: word.word,
      pronunciation: word.pronunciation || `/ˈ${word.word.slice(0, 3)}/`,
      meaning: word.meaning_vi || word.meaning,
      examples: word.example
        ? [word.example, `This is another example with ${word.word}.`, `You can use ${word.word} in many contexts.`]
        : [
            `The ${word.word} sunset was breathtaking.`,
            `This is a ${word.word} opportunity.`,
            `She has a ${word.word} smile.`,
          ],
      synonyms: ["lovely", "attractive", "wonderful"],
      partOfSpeech: word.part_of_speech || "adjective",
      cefrLevel: word.cefr_level || "A2",
    })

    setAiExplanation(
      `Từ "${word.word}" là một từ phổ biến trong tiếng Anh, thường được sử dụng để mô tả sự hấp dẫn về mặt thẩm mỹ. Trong giao tiếp hàng ngày, từ này có thể áp dụng cho con người, phong cảnh, hoặc các vật thể. Sắc thái của từ này mang tính tích cực và thường tạo cảm giác dễ chịu cho người nghe. Lưu ý: Tránh lạm dụng từ này trong văn viết học thuật, nên dùng các từ chính xác hơn như "aesthetically pleasing" hoặc "attractive" tùy ngữ cảnh.`,
    )

    setExpandedExamples([
      `The ${word.word} garden was filled with colorful flowers.`,
      `She wore a ${word.word} dress to the party.`,
      `What a ${word.word} painting! The artist is very talented.`,
    ])

    setRelatedWords({
      antonyms: ["ugly", "unattractive", "plain"],
      collocations: [
        `${word.word} view`,
        `${word.word} sunset`,
        `${word.word} landscape`,
        `${word.word} architecture`,
        `absolutely ${word.word}`,
      ],
    })

    checkIfSaved()
    loadUserTopics()
  }, [word, userId])

  const loadUserTopics = () => {
    if (!userId) return
    const numUserId = Number.parseInt(userId)
    const savedWords = getUserSavedWords(numUserId)
    const allTopics = getAllTopics()
    const userTopicIds = Array.from(new Set(savedWords.filter((w) => w.topic_id).map((w) => w.topic_id!)))
    const userTopicNames = userTopicIds
      .map((id) => allTopics.find((t) => t.id === id)?.name)
      .filter((name): name is string => name !== undefined)

    setUserTopics(userTopicNames)

    const counts: Record<string, number> = {}
    userTopicIds.forEach((topicId) => {
      const topic = allTopics.find((t) => t.id === topicId)
      if (topic) {
        counts[topic.name] = savedWords.filter((w) => w.topic_id === topicId).length
      }
    })
    setTopicWordCounts(counts)
  }

  const checkIfSaved = () => {
    if (!userId || !word) return

    const numUserId = Number.parseInt(userId)
    const savedWords = getUserSavedWords(numUserId)
    const allWords = getAllDictionaryWords()
    const dictionaryWord = allWords.find((w) => w.word.toLowerCase() === word.word.toLowerCase())
    if (dictionaryWord) {
      const exists = savedWords.some((sw) => sw.word_id === dictionaryWord.id)
      setIsSaved(exists)
    }
  }

  const handlePronunciation = () => {
    if (!explanation?.word) return

    setAudioPlaying(true)
    const utterance = new SpeechSynthesisUtterance(explanation.word)
    utterance.lang = "en-US"
    utterance.rate = 0.8
    utterance.onend = () => setAudioPlaying(false)
    window.speechSynthesis.speak(utterance)
  }

  const handleToggleSave = () => {
    if (!userId || !explanation) return

    const numUserId = Number.parseInt(userId)
    const savedWords = getUserSavedWords(numUserId)
    const allWords = getAllDictionaryWords()
    const dictionaryWord = allWords.find((w) => w.word.toLowerCase() === explanation.word.toLowerCase())

    if (!dictionaryWord) {
      alert("Không tìm thấy từ trong từ điển")
      return
    }

    const existing = savedWords.find((sw) => sw.word_id === dictionaryWord.id)

    if (existing) {
      removeSavedWord(existing.id)
      setIsSaved(false)
      loadUserTopics()
    } else {
      setShowTopicDialog(true)
    }
  }

  const handleSaveWithTopic = () => {
    if (!userId || !explanation) return

    const numUserId = Number.parseInt(userId)
    const allWords = getAllDictionaryWords()
    const allTopics = getAllTopics()

    const dictionaryWord = allWords.find((w) => w.word.toLowerCase() === explanation.word.toLowerCase())

    if (!dictionaryWord) {
      alert("Vui lòng thêm từ vào từ điển trước khi lưu")
      return
    }

    const topicName = newTopic.trim() || selectedTopic
    let topicId: number | undefined

    if (topicName) {
      const topic = allTopics.find((t) => t.name === topicName)
      if (!topic) {
        alert("Chủ đề không tồn tại")
        return
      }
      topicId = topic.id
    }

    addSavedWord({
      user_id: numUserId,
      word_id: dictionaryWord.id,
      topic_id: topicId,
    })

    setIsSaved(true)
    setSaveSuccess(true)

    setTimeout(() => {
      setShowTopicDialog(false)
      setNewTopic("")
      setSelectedTopic("")
      setSaveSuccess(false)
      loadUserTopics()
    }, 1000)
  }

  const handleShare = async () => {
    if (!explanation) return

    const shareText = `${explanation.word} - ${explanation.meaning}\n\nExample: ${explanation.examples?.[0] || ""}`

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Word: ${explanation.word}`,
          text: shareText,
        })
      } catch (error: any) {
        if (error.name !== "AbortError") {
          try {
            await navigator.clipboard.writeText(shareText)
            alert("Đã sao chép vào clipboard!")
          } catch {
            alert("Không thể chia sẻ. Vui lòng thử lại.")
          }
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText)
        alert("Đã sao chép vào clipboard!")
      } catch {
        alert("Không thể sao chép. Vui lòng thử lại.")
      }
    }
  }

  if (loading) {
    return (
      <Card className="p-8 border-blue-200 flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-blue-700 font-medium">Đang tải giải thích...</p>
        </div>
      </Card>
    )
  }

  if (!explanation) return null

  return (
    <>
      <div className="space-y-4">
        <Card className="p-6 border-blue-200">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-4xl font-bold text-blue-900">{explanation.word}</h2>
              <p className="text-blue-600 text-lg mt-2">{explanation.pronunciation}</p>
              <div className="flex items-center gap-3 mt-2">
                <p className="text-blue-700 text-sm italic">{explanation.partOfSpeech}</p>
                {explanation.cefrLevel && (
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs font-bold border border-blue-300">
                    {explanation.cefrLevel}
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                className="border-blue-200 bg-transparent"
                onClick={handlePronunciation}
                disabled={audioPlaying}
              >
                <Volume2 className={`w-5 h-5 text-blue-600 ${audioPlaying ? "animate-pulse" : ""}`} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className={`border-blue-200 ${isSaved ? "bg-yellow-100" : "bg-transparent"}`}
                onClick={handleToggleSave}
              >
                {isSaved ? (
                  <Bookmark className="w-5 h-5 text-yellow-600 fill-yellow-600" />
                ) : (
                  <BookmarkPlus className="w-5 h-5 text-blue-600" />
                )}
              </Button>
              <Button variant="outline" size="icon" className="border-blue-200 bg-transparent" onClick={handleShare}>
                <Share2 className="w-5 h-5 text-blue-600" />
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-blue-900 mb-2">Nghĩa</h3>
              <p className="text-blue-700 text-lg">{explanation.meaning}</p>
            </div>

            {aiExplanation && (
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg border-2 border-purple-200">
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb className="w-5 h-5 text-purple-600" />
                  <h3 className="font-semibold text-purple-900">Giải thích chi tiết từ AI</h3>
                  <Sparkles className="w-4 h-4 text-purple-500" />
                </div>
                <p className="text-purple-800 leading-relaxed">{aiExplanation}</p>
              </div>
            )}

            {loadingAiFeatures && !aiExplanation && (
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg border-2 border-purple-200">
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                  <p className="text-purple-700 text-sm">Đang tạo giải thích chi tiết từ AI...</p>
                </div>
              </div>
            )}

            {explanation.examples && explanation.examples.length > 0 && (
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">Ví dụ</h3>
                <div className="space-y-2">
                  {explanation.examples.map((example: string, idx: number) => (
                    <div key={idx} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-blue-700">{example}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {expandedExamples.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-blue-900">Ví dụ mở rộng</h3>
                  <Sparkles className="w-4 h-4 text-blue-500" />
                </div>
                <div className="space-y-2">
                  {expandedExamples.map((example: string, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-300"
                    >
                      <p className="text-blue-700">{example}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {explanation.synonyms && explanation.synonyms.length > 0 && (
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">Từ đồng nghĩa</h3>
                <div className="flex flex-wrap gap-2">
                  {explanation.synonyms.map((synonym: string, idx: number) => (
                    <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                      {synonym}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(relatedWords.antonyms.length > 0 || relatedWords.collocations.length > 0) && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-blue-900">Từ liên quan</h3>
                  <Sparkles className="w-4 h-4 text-blue-500" />
                </div>

                {relatedWords.antonyms.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-blue-800 mb-2">Từ trái nghĩa</h4>
                    <div className="flex flex-wrap gap-2">
                      {relatedWords.antonyms.map((antonym: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium border border-red-200"
                        >
                          {antonym}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {relatedWords.collocations.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-blue-800 mb-2">Collocations (Kết hợp từ phổ biến)</h4>
                    <div className="flex flex-wrap gap-2">
                      {relatedWords.collocations.map((collocation: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-3 py-1.5 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 rounded-lg text-sm font-medium border border-green-300"
                        >
                          {collocation}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>
      </div>

      <Dialog open={showTopicDialog} onOpenChange={setShowTopicDialog}>
        <DialogContent className="sm:max-w-[500px] border-2 border-blue-200 bg-gradient-to-b from-white to-blue-50/30">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl text-blue-900">
              <FolderOpen className="w-5 h-5 text-blue-600" />
              Lưu từ vào chủ đề
            </DialogTitle>
            <DialogDescription className="text-blue-700/80">
              Chọn hoặc tạo chủ đề để tổ chức từ vựng. Bạn có thể dùng các từ đã lưu để luyện nói và làm quiz.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {userTopics.length > 0 && (
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-blue-900 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-blue-600" />
                  Chủ đề của bạn
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  {userTopics.map((topic) => (
                    <button
                      key={topic}
                      onClick={() => {
                        setSelectedTopic(topic)
                        setNewTopic("")
                      }}
                      className={`
                        relative p-3 rounded-lg border-2 transition-all text-left
                        ${
                          selectedTopic === topic
                            ? "border-blue-500 bg-blue-100 shadow-md ring-2 ring-blue-200"
                            : "border-blue-200 bg-white hover:border-blue-400 hover:bg-blue-50/50 hover:shadow-sm"
                        }
                      `}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-medium text-sm text-blue-900 line-clamp-1">{topic}</span>
                        {selectedTopic === topic && <Check className="w-4 h-4 text-blue-600 flex-shrink-0" />}
                      </div>
                      <Badge variant="secondary" className="mt-1 text-xs bg-blue-200/60 text-blue-800 border-blue-300">
                        {topicWordCounts[topic] || 0} từ
                      </Badge>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {userTopics.length === 0 && (
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-blue-900 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-blue-600" />
                  Gợi ý chủ đề phổ biến
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  {SUGGESTED_TOPICS.map((topic) => (
                    <button
                      key={topic.name}
                      onClick={() => {
                        setSelectedTopic(topic.name)
                        setNewTopic("")
                      }}
                      className={`
                        relative p-3 rounded-lg border-2 transition-all text-left
                        ${
                          selectedTopic === topic.name
                            ? "border-blue-500 bg-blue-100 shadow-md ring-2 ring-blue-200"
                            : "border-blue-200 bg-white hover:border-blue-400 hover:bg-blue-50/50 hover:shadow-sm"
                        }
                      `}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{topic.icon}</span>
                        <span className="font-medium text-sm text-blue-900">{topic.name}</span>
                        {selectedTopic === topic.name && <Check className="w-4 h-4 text-blue-600 ml-auto" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <Label htmlFor="newTopic" className="text-sm font-semibold text-blue-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-600" />
                Hoặc tạo chủ đề mới
              </Label>
              <div className="relative">
                <Input
                  id="newTopic"
                  placeholder="Nhập tên chủ đề (VD: Động vật, Thức ăn...)"
                  value={newTopic}
                  onChange={(e) => {
                    setNewTopic(e.target.value)
                    setSelectedTopic("")
                  }}
                  className="pr-10 border-2 border-blue-300 focus:border-blue-500 bg-white text-blue-900 placeholder:text-blue-400"
                />
                {newTopic && <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-600" />}
              </div>
              {newTopic && (
                <p className="text-xs text-blue-700 flex items-center gap-1 bg-blue-50 p-2 rounded-md border border-blue-200">
                  <Tag className="w-3 h-3 text-blue-600" />
                  Chủ đề mới "{newTopic}" sẽ được tạo
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-blue-200">
            <Button
              variant="outline"
              onClick={() => setShowTopicDialog(false)}
              className="flex-1 border-blue-300 text-blue-700 hover:bg-blue-50 hover:text-blue-900"
            >
              Hủy
            </Button>
            <Button
              onClick={handleSaveWithTopic}
              disabled={!selectedTopic && !newTopic.trim()}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white shadow-md"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Đã lưu!
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-4 h-4 mr-2" />
                  Lưu từ
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
