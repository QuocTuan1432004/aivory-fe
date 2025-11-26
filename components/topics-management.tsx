"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Plus, Trash2, Edit2 } from "lucide-react"
import { getAllTopics, addTopic, deleteTopic, type Topic } from "@/lib/storage"

export default function TopicsManagementTab() {
  const [topics, setTopics] = useState<Topic[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    icon: "", // Added icon field from database
  })

  useEffect(() => {
    loadTopics()
  }, [])

  const loadTopics = () => {
    setTopics(getAllTopics())
  }

  const handleSubmit = () => {
    if (!formData.name || !formData.description) {
      alert("Vui lòng nhập tên và mô tả chủ đề")
      return
    }

    if (editingId) {
      alert("Chức năng chỉnh sửa đang được phát triển")
      return
    }

    addTopic({
      ...formData,
    })

    setFormData({
      name: "",
      description: "",
      icon: "",
    })
    setShowForm(false)
    loadTopics()
  }

  const handleEdit = (topic: Topic) => {
    alert("Chức năng chỉnh sửa đang được phát triển")
    return
  }

  const handleDelete = (id: number) => {
    if (confirm("Bạn có chắc muốn xóa chủ đề này?")) {
      deleteTopic(id)
      loadTopics()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản lý chủ đề</h1>
          <p className="text-muted-foreground mt-2">Tạo và quản lý các chủ đề học tập</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Thêm chủ đề
        </Button>
      </div>

      {showForm && (
        <Card className="p-6 border-blue-200">
          <h3 className="text-lg font-semibold mb-4">{editingId ? "Chỉnh sửa chủ đề" : "Thêm chủ đề mới"}</h3>
          <div className="space-y-4">
            <div>
              <Label>Tên chủ đề *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Animals, Food, Travel..."
                className="border-blue-200"
              />
            </div>
            <div>
              <Label>Icon (emoji)</Label>
              <Input
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                placeholder="🐾, 🍔, ✈️..."
                className="border-blue-200"
              />
            </div>
            <div>
              <Label>Mô tả *</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Mô tả chi tiết về chủ đề..."
                className="border-blue-200"
                rows={4}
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
                  name: "",
                  description: "",
                  icon: "",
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

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {topics.map((topic) => (
          <Card key={topic.id} className="p-6 border-blue-200 hover:border-blue-400 transition-all">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {topic.icon && <span className="text-2xl">{topic.icon}</span>}
                    <h3 className="font-bold text-lg">{topic.name}</h3>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{topic.description}</p>
              <div className="flex gap-2 pt-4 border-t">
                <Button size="sm" variant="outline" onClick={() => handleEdit(topic)} className="flex-1">
                  <Edit2 className="w-4 h-4 mr-2" />
                  Sửa
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(topic.id)}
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
