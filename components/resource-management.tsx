"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Trash2, Edit2 } from "lucide-react"
import { getAllResources, addResource, deleteResource, updateResource, type LearningResource } from "@/lib/storage"

export default function ResourceManagement() {
  const [resources, setResources] = useState<LearningResource[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    level: "beginner",
    description: "",
    duration: 15,
    type: "lesson" as "lesson" | "article" | "video",
  })

  useEffect(() => {
    loadResources()
  }, [])

  const loadResources = () => {
    const allResources = getAllResources()
    setResources(allResources)
  }

  const handleAddResource = () => {
    if (formData.title && formData.category && formData.level) {
      if (editingId) {
        updateResource(editingId, formData)
        setEditingId(null)
      } else {
        addResource(formData)
      }
      setFormData({ title: "", category: "", level: "beginner", description: "", duration: 15, type: "lesson" })
      setShowForm(false)
      loadResources()
    }
  }

  const handleEditResource = (resource: LearningResource) => {
    setFormData({
      title: resource.title,
      category: resource.category,
      level: resource.level,
      description: resource.description,
      duration: resource.duration,
      type: resource.type,
    })
    setEditingId(resource.id)
    setShowForm(true)
  }

  const handleDeleteResource = (id: string) => {
    if (confirm("Bạn có chắc muốn xóa tài nguyên này?")) {
      deleteResource(id)
      loadResources()
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingId(null)
    setFormData({ title: "", category: "", level: "beginner", description: "", duration: 15, type: "lesson" })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-blue-900">Quản lý tài nguyên học tập</h1>
          <p className="text-blue-700 mt-2">Thêm, sửa, xóa bài học, tài liệu, video</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Thêm tài nguyên
        </Button>
      </div>

      {showForm && (
        <Card className="p-6 border-blue-200">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">
            {editingId ? "Chỉnh sửa tài nguyên" : "Thêm tài nguyên mới"}
          </h3>
          <div className="space-y-4">
            <Input
              placeholder="Tiêu đề"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="border-blue-200"
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                placeholder="Danh mục (Grammar, Vocabulary, etc.)"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="border-blue-200"
              />
              <Select value={formData.level} onValueChange={(value) => setFormData({ ...formData, level: value })}>
                <SelectTrigger className="border-blue-200">
                  <SelectValue placeholder="Chọn cấp độ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
                <SelectTrigger className="border-blue-200">
                  <SelectValue placeholder="Loại tài nguyên" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lesson">Bài học</SelectItem>
                  <SelectItem value="article">Bài viết</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="number"
                placeholder="Thời lượng (phút)"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: Number.parseInt(e.target.value) || 15 })}
                className="border-blue-200"
              />
            </div>
            <Textarea
              placeholder="Mô tả"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="border-blue-200"
            />
            <div className="flex gap-2">
              <Button onClick={handleAddResource} className="flex-1 bg-blue-600 hover:bg-blue-700">
                {editingId ? "Cập nhật" : "Thêm"}
              </Button>
              <Button
                onClick={handleCancel}
                variant="outline"
                className="flex-1 border-blue-200 text-blue-600 hover:bg-blue-50 bg-transparent"
              >
                Hủy
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-4">
        {resources.length === 0 ? (
          <Card className="p-8 border-blue-200 text-center">
            <p className="text-blue-600">Chưa có tài nguyên nào. Nhấn "Thêm tài nguyên" để bắt đầu.</p>
          </Card>
        ) : (
          resources.map((resource) => (
            <Card key={resource.id} className="p-4 border-blue-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-blue-900">{resource.title}</h3>
                  <p className="text-sm text-blue-700 mt-1">{resource.description}</p>
                  <div className="flex gap-2 mt-2">
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">{resource.category}</span>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">{resource.level}</span>
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">{resource.type}</span>
                    <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded">
                      {resource.duration}m
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEditResource(resource)}
                    className="border-blue-200 text-blue-600 hover:bg-blue-50 bg-transparent"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => handleDeleteResource(resource.id)}
                    size="sm"
                    variant="outline"
                    className="border-red-200 text-red-600 hover:bg-red-50 bg-transparent"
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
  )
}
