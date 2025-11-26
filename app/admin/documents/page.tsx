"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import AdminLayout from "@/components/admin-layout"
import { getCurrentUser, getAllDocuments } from "@/lib/storage"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Upload, FileText, Trash2, File, History, RefreshCw, CheckCircle, XCircle } from "lucide-react"

type EmbeddingHistory = {
  id: string
  documentId: string
  documentTitle: string
  status: "success" | "failed" | "processing"
  timestamp: string
  chunks: number
  error?: string
}

export default function DocumentsManagementPage() {
  const [user, setUser] = useState<any>(null)
  const [documents, setDocuments] = useState<any[]>([])
  const [showHistoryDialog, setShowHistoryDialog] = useState(false)
  const [embeddingHistory, setEmbeddingHistory] = useState<EmbeddingHistory[]>([])
  const [rebuilding, setRebuilding] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const userData = getCurrentUser()
    if (!userData) {
      router.push("/")
      return
    }
    if (userData.role !== "admin") {
      router.push("/dashboard")
      return
    }
    setUser(userData)
    setDocuments(getAllDocuments())
    loadEmbeddingHistory()
  }, [router])

  const loadEmbeddingHistory = () => {
    const historyJson = localStorage.getItem("embedding_history")
    if (historyJson) {
      setEmbeddingHistory(JSON.parse(historyJson))
    } else {
      // Mock data for demo
      const mockHistory: EmbeddingHistory[] = [
        {
          id: "1",
          documentId: "doc1",
          documentTitle: "English Grammar Guide.pdf",
          status: "success",
          timestamp: new Date(Date.now() - 86400000).toISOString(),
          chunks: 125,
        },
        {
          id: "2",
          documentId: "doc2",
          documentTitle: "IELTS Vocabulary.txt",
          status: "success",
          timestamp: new Date(Date.now() - 172800000).toISOString(),
          chunks: 89,
        },
        {
          id: "3",
          documentId: "doc3",
          documentTitle: "Business English.pdf",
          status: "failed",
          timestamp: new Date(Date.now() - 259200000).toISOString(),
          chunks: 0,
          error: "File format not supported",
        },
      ]
      setEmbeddingHistory(mockHistory)
      localStorage.setItem("embedding_history", JSON.stringify(mockHistory))
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach((file) => {
      if (file.type === "text/plain" || file.type === "application/pdf") {
        const reader = new FileReader()
        reader.onload = (event) => {
          const newDoc = {
            id: Date.now().toString(),
            title: file.name,
            content: event.target?.result as string,
            type: file.type === "application/pdf" ? "pdf" : "txt",
            uploadedAt: new Date().toISOString(),
          }
          const updatedDocs = [...documents, newDoc]
          setDocuments(updatedDocs)
          localStorage.setItem("language_learning_documents", JSON.stringify(updatedDocs))

          // Add to embedding history
          const newHistory: EmbeddingHistory = {
            id: Date.now().toString(),
            documentId: newDoc.id,
            documentTitle: newDoc.title,
            status: "success",
            timestamp: new Date().toISOString(),
            chunks: Math.floor(Math.random() * 100) + 50,
          }
          const updatedHistory = [newHistory, ...embeddingHistory]
          setEmbeddingHistory(updatedHistory)
          localStorage.setItem("embedding_history", JSON.stringify(updatedHistory))
        }
        reader.readAsText(file)
      } else {
        alert("Chỉ hỗ trợ file .txt và .pdf")
      }
    })
    e.target.value = ""
  }

  const handleDelete = (docId: string) => {
    if (confirm("Bạn có chắc muốn xóa tài liệu này?")) {
      const updatedDocs = documents.filter((d) => d.id !== docId)
      setDocuments(updatedDocs)
      localStorage.setItem("language_learning_documents", JSON.stringify(updatedDocs))
    }
  }

  const handleRebuildEmbeddings = () => {
    if (confirm("Bạn có chắc muốn rebuild tất cả embeddings? Quá trình này có thể mất vài phút.")) {
      setRebuilding(true)

      // Simulate rebuild process
      setTimeout(() => {
        const newHistory: EmbeddingHistory[] = documents.map((doc) => ({
          id: Date.now().toString() + doc.id,
          documentId: doc.id,
          documentTitle: doc.title,
          status: "success",
          timestamp: new Date().toISOString(),
          chunks: Math.floor(Math.random() * 100) + 50,
        }))

        const updatedHistory = [...newHistory, ...embeddingHistory]
        setEmbeddingHistory(updatedHistory)
        localStorage.setItem("embedding_history", JSON.stringify(updatedHistory))
        setRebuilding(false)
        alert("Rebuild embeddings thành công!")
      }, 3000)
    }
  }

  if (!user) return null

  return (
    <AdminLayout user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Quản lý tài liệu</h1>
            <p className="text-muted-foreground mt-2">Upload file .txt hoặc .pdf cho hệ thống RAG</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowHistoryDialog(true)}
              className="border-blue-300 text-blue-700 hover:bg-blue-50"
            >
              <History className="w-4 h-4 mr-2" />
              Lịch sử embedding
            </Button>
            <Button
              onClick={handleRebuildEmbeddings}
              disabled={rebuilding || documents.length === 0}
              className="bg-green-600 hover:bg-green-700"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${rebuilding ? "animate-spin" : ""}`} />
              Rebuild embeddings
            </Button>
          </div>
        </div>

        <Card className="p-6">
          <div className="mb-6">
            <label htmlFor="file-upload">
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-500 cursor-pointer transition-colors">
                <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-lg font-medium mb-2">Tải lên tài liệu</p>
                <p className="text-sm text-muted-foreground">Hỗ trợ file .txt và .pdf (tối đa 10MB)</p>
                <Input
                  id="file-upload"
                  type="file"
                  accept=".txt,.pdf"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            </label>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-lg">Danh sách tài liệu ({documents.length})</h3>
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-4 border rounded-xl hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    {doc.type === "pdf" ? (
                      <File className="w-6 h-6 text-blue-600" />
                    ) : (
                      <FileText className="w-6 h-6 text-blue-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{doc.title}</p>
                    <p className="text-sm text-muted-foreground">
                      Tải lên: {new Date(doc.uploadedAt).toLocaleDateString("vi-VN")}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(doc.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}

            {documents.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">Chưa có tài liệu nào</div>
            )}
          </div>
        </Card>
      </div>

      <Dialog open={showHistoryDialog} onOpenChange={setShowHistoryDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto bg-gradient-to-br from-purple-50 via-white to-violet-50 border-2 border-purple-300">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl bg-gradient-to-r from-purple-600 to-violet-600 bg-clip-text text-transparent font-bold">
              <History className="w-5 h-5 text-purple-600" />
              Lịch sử embedding
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3 pt-4">
            {embeddingHistory.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">Chưa có lịch sử embedding nào</div>
            ) : (
              embeddingHistory.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-lg border-2 transition-all hover:shadow-md ${
                    item.status === "success"
                      ? "border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50"
                      : item.status === "failed"
                        ? "border-rose-300 bg-gradient-to-r from-rose-50 to-pink-50"
                        : "border-purple-300 bg-gradient-to-r from-purple-50 to-violet-50"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <FileText className="w-4 h-4 text-purple-600" />
                        <p className="font-semibold text-gray-800">{item.documentTitle}</p>
                        {item.status === "success" && <CheckCircle className="w-4 h-4 text-emerald-600" />}
                        {item.status === "failed" && <XCircle className="w-4 h-4 text-rose-600" />}
                        {item.status === "processing" && <RefreshCw className="w-4 h-4 text-purple-600 animate-spin" />}
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>Thời gian: {new Date(item.timestamp).toLocaleString("vi-VN")}</p>
                        {item.status === "success" && <p>Số chunks: {item.chunks}</p>}
                        {item.error && <p className="text-rose-600 font-medium">Lỗi: {item.error}</p>}
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${
                        item.status === "success"
                          ? "bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-700 border border-emerald-200"
                          : item.status === "failed"
                            ? "bg-gradient-to-r from-rose-100 to-pink-100 text-rose-700 border border-rose-200"
                            : "bg-gradient-to-r from-purple-100 to-violet-100 text-purple-700 border border-purple-200"
                      }`}
                    >
                      {item.status === "success" ? "Thành công" : item.status === "failed" ? "Thất bại" : "Đang xử lý"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  )
}
