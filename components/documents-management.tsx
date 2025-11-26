"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Plus, Trash2, Edit2, FileText } from "lucide-react"
import { getAllDocuments, addDocument, deleteDocument, getCurrentUser, type Document } from "@/lib/storage"

export default function DocumentsManagementTab() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    content: "",
  })

  useEffect(() => {
    loadDocuments()
  }, [])

  const loadDocuments = () => {
    setDocuments(getAllDocuments())
  }

  const handleSubmit = () => {
    if (!formData.title || !formData.content) {
      alert("Vui lòng nhập tiêu đề và nội dung")
      return
    }

    const currentUser = getCurrentUser()
    if (!currentUser) return

    if (editingId) {
      alert("Chức năng chỉnh sửa đang được phát triển")
      return
    }

    addDocument({
      ...formData,
      uploaded_by: Number.parseInt(currentUser.id),
      embedding_id: `embed_${Date.now()}`,
    })

    setFormData({
      title: "",
      content: "",
    })
    setShowForm(false)
    loadDocuments()
  }

  const handleEdit = (doc: Document) => {
    alert("Chức năng chỉnh sửa đang được phát triển")
    return
  }

  const handleDelete = (id: number) => {
    if (confirm("Bạn có chắc muốn xóa tài liệu này?")) {
      deleteDocument(id)
      loadDocuments()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản lý tài liệu RAG</h1>
          <p className="text-muted-foreground mt-2">Upload và quản lý tài liệu học tập cho hệ thống RAG</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Thêm tài liệu
        </Button>
      </div>

      {showForm && (
        <Card className="p-6 border-blue-200">
          <h3 className="text-lg font-semibold mb-4">{editingId ? "Chỉnh sửa tài liệu" : "Thêm tài liệu mới"}</h3>
          <div className="space-y-4">
            <div>
              <Label>Tiêu đề *</Label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="English Grammar Guide"
                className="border-blue-200"
              />
            </div>
            <div>
              <Label>Nội dung *</Label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Nhập nội dung tài liệu..."
                className="border-blue-200"
                rows={12}
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button onClick={handleSubmit} className="flex-1 bg-blue-600 hover:bg-blue-700">
              {editingId ? "Cập nhật" : "Thêm"}
            </Button>
            <Button
              onClick={() => {
                setShowForm(false)
                setEditingId(null)
                setFormData({
                  title: "",
                  content: "",
                })
              }}
              variant="outline"
              className="flex-1"
            >
              Hủy
            </Button>
          </div>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {documents.map((doc) => (
          <Card key={doc.id} className="p-6 border-blue-200 hover:border-blue-400 transition-all">
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{doc.title}</h3>
                  <p className="text-xs text-gray-500 mt-1">{new Date(doc.created_at).toLocaleDateString("vi-VN")}</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 line-clamp-3">{doc.content}</p>
              <div className="flex gap-2 pt-4 border-t">
                <Button size="sm" variant="outline" onClick={() => handleEdit(doc)} className="flex-1">
                  <Edit2 className="w-4 h-4 mr-2" />
                  Sửa
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(doc.id)}
                  className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Xóa
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
