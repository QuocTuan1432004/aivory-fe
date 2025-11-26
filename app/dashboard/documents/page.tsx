"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getCurrentUser, getAllDocuments, type Document } from "@/lib/storage"
import { FileText, Search, MessageCircle, Send } from "lucide-react"
import { generateText } from "ai"

export default function DocumentsPage() {
  const [user, setUser] = useState<any>(null)
  const [documents, setDocuments] = useState<Document[]>([])
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.push("/")
      return
    }
    setUser(currentUser)
    setDocuments(getAllDocuments())
  }, [router])

  const filteredDocs = documents.filter(
    (doc) =>
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.content.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleAskQuestion = async () => {
    if (!question.trim() || !selectedDoc || loading) return

    setLoading(true)
    try {
      const { text } = await generateText({
        model: "openai/gpt-4o-mini",
        prompt: `Based on the following document content, answer the user's question in Vietnamese.

Document Title: ${selectedDoc.title}
Document Content: ${selectedDoc.content}

User Question: ${question}

Provide a clear, concise answer in Vietnamese.`,
      })
      setAnswer(text)
    } catch (error: any) {
      console.error("Error asking question:", error)
      if (error?.message?.includes("credit card")) {
        setAnswer(
          "Demo mode: Chức năng AI RAG yêu cầu thiết lập credit card trên Vercel AI Gateway. Bạn có thể đọc nội dung tài liệu trực tiếp.",
        )
      } else {
        setAnswer("Không thể xử lý câu hỏi. Vui lòng thử lại sau.")
      }
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-blue-900 mb-2">Tài liệu học tập</h1>
          <p className="text-blue-700">Đọc tài liệu và hỏi AI về nội dung</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Document List */}
          <Card className="p-6 border-blue-200">
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                <Input
                  placeholder="Tìm kiếm tài liệu..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-blue-200"
                />
              </div>
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {filteredDocs.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-blue-300 mx-auto mb-2" />
                  <p className="text-blue-600 text-sm">Chưa có tài liệu nào</p>
                </div>
              ) : (
                filteredDocs.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => {
                      setSelectedDoc(doc)
                      setAnswer("")
                      setQuestion("")
                    }}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                      selectedDoc?.id === doc.id
                        ? "border-blue-600 bg-blue-50"
                        : "border-blue-200 hover:border-blue-400 hover:bg-blue-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <FileText className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-blue-900 truncate">{doc.title}</p>
                        <p className="text-xs text-blue-600 mt-1">
                          {new Date(doc.created_at).toLocaleDateString("vi-VN")}
                        </p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </Card>

          {/* Document Content */}
          <Card className="lg:col-span-2 p-6 border-blue-200">
            {selectedDoc ? (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-blue-900 mb-2">{selectedDoc.title}</h2>
                  <p className="text-sm text-blue-600">
                    Ngày tạo: {new Date(selectedDoc.created_at).toLocaleDateString("vi-VN")}
                  </p>
                </div>

                <div className="bg-blue-50 p-6 rounded-lg border border-blue-200 max-h-96 overflow-y-auto">
                  <p className="text-blue-900 whitespace-pre-wrap leading-relaxed">{selectedDoc.content}</p>
                </div>

                {/* RAG Q&A Section */}
                <div className="border-t-2 border-blue-200 pt-6">
                  <h3 className="font-semibold text-blue-900 mb-4 flex items-center gap-2">
                    <MessageCircle className="w-5 h-5" />
                    Hỏi AI về tài liệu
                  </h3>

                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Đặt câu hỏi về nội dung tài liệu..."
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleAskQuestion()}
                        className="border-blue-200"
                      />
                      <Button
                        onClick={handleAskQuestion}
                        disabled={loading || !question.trim()}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>

                    {answer && (
                      <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <p className="text-sm font-semibold text-green-900 mb-2">Câu trả lời:</p>
                        <p className="text-green-800 whitespace-pre-wrap">{answer}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-96">
                <div className="text-center">
                  <FileText className="w-16 h-16 text-blue-300 mx-auto mb-4" />
                  <p className="text-blue-700 font-medium">Chọn một tài liệu để xem nội dung</p>
                  <p className="text-blue-600 text-sm mt-2">Bạn có thể hỏi AI về nội dung tài liệu</p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
