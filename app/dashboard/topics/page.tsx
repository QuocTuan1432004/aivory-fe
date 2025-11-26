"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import DashboardLayout from "@/components/dashboard-layout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  getCurrentUser,
  getUserTopics,
  createTopic,
  updateTopic,
  deleteTopic,
  getUserSavedWords,
  type Topic,
} from "@/lib/storage"
import { BookOpen, Layers, Plus, Pencil, Trash2, Calendar } from "lucide-react"
import Link from "next/link"

export default function TopicsPage() {
  const [user, setUser] = useState<any>(null)
  const [topics, setTopics] = useState<Topic[]>([])
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null)
  const [formData, setFormData] = useState({ name: "", description: "", icon: "" })
  const router = useRouter()

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.push("/")
      return
    }
    setUser(currentUser)
    loadTopics(currentUser.id)
  }, [router])

  const loadTopics = (userId: number) => {
    const userTopics = getUserTopics(userId)
    setTopics(userTopics)
  }

  const getTopicWordCount = (topicId: number) => {
    if (!user) return 0
    const savedWords = getUserSavedWords(user.id)
    return savedWords.filter((w) => w.topic_id === topicId).length
  }

  const handleCreateTopic = () => {
    if (!user || !formData.name.trim()) return

    createTopic({
      user_id: user.id,
      name: formData.name.trim(),
      description: formData.description.trim(),
      icon: formData.icon.trim(),
    })

    loadTopics(user.id)
    setIsCreateDialogOpen(false)
    setFormData({ name: "", description: "", icon: "" })
  }

  const handleEditTopic = () => {
    if (!editingTopic || !formData.name.trim()) return

    updateTopic(editingTopic.id, {
      name: formData.name.trim(),
      description: formData.description.trim(),
      icon: formData.icon.trim(),
    })

    loadTopics(user.id)
    setIsEditDialogOpen(false)
    setEditingTopic(null)
    setFormData({ name: "", description: "", icon: "" })
  }

  const handleDeleteTopic = (topicId: number) => {
    if (!confirm("Bạn có chắc muốn xóa chủ đề này? Các từ đã lưu sẽ không bị xóa.")) return

    deleteTopic(topicId)
    if (user) loadTopics(user.id)
  }

  const openEditDialog = (topic: Topic) => {
    setEditingTopic(topic)
    setFormData({
      name: topic.name,
      description: topic.description || "",
      icon: topic.icon || "",
    })
    setIsEditDialogOpen(true)
  }

  if (!user) return null

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-blue-900 mb-2">Chủ đề của tôi</h1>
            <p className="text-blue-700">Quản lý các chủ đề học tập của bạn</p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            Tạo chủ đề mới
          </Button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topics.length === 0 ? (
            <Card className="col-span-full p-12 border-blue-200">
              <div className="text-center">
                <Layers className="w-16 h-16 text-blue-300 mx-auto mb-4" />
                <p className="text-blue-700 font-medium mb-2">Chưa có chủ đề nào</p>
                <p className="text-blue-600 text-sm">Nhấn nút "Tạo chủ đề mới" để bắt đầu</p>
              </div>
            </Card>
          ) : (
            topics.map((topic) => {
              return (
                <Card
                  key={topic.id}
                  className="p-6 border-blue-200 hover:border-blue-400 transition-all hover:shadow-lg group"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {topic.icon && (
                          <div className="text-4xl p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                            {topic.icon}
                          </div>
                        )}
                        {!topic.icon && (
                          <div className="p-3 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                            <BookOpen className="w-6 h-6 text-blue-600" />
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => openEditDialog(topic)}
                          className="h-8 w-8 text-blue-600 hover:bg-blue-100"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDeleteTopic(topic.id)}
                          className="h-8 w-8 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-bold text-blue-900 text-xl mb-2">{topic.name}</h3>
                      <p className="text-blue-700 text-sm leading-relaxed">{topic.description}</p>
                    </div>

                    <div className="pt-4 border-t border-blue-200 space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-blue-600 flex items-center gap-1">
                          <BookOpen className="w-4 h-4" />
                          {getTopicWordCount(topic.id)} từ đã lưu
                        </span>
                        <span className="text-blue-500 text-xs flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(topic.created_at).toLocaleDateString("vi-VN")}
                        </span>
                      </div>
                      <Link href={`/dashboard/topics/${topic.id}`} className="block">
                        <Button
                          size="sm"
                          className="w-full bg-blue-600 hover:bg-blue-700 group-hover:translate-x-1 transition-transform"
                        >
                          Xem chi tiết
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              )
            })
          )}
        </div>
      </div>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="bg-gradient-to-br from-blue-50 to-white border-blue-300">
          <DialogHeader>
            <DialogTitle className="text-2xl bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
              Tạo chủ đề mới
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label htmlFor="create-name" className="text-blue-900">
                Tên chủ đề
              </Label>
              <Input
                id="create-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ví dụ: Từ vựng về Du lịch"
                className="border-blue-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <Label htmlFor="create-description" className="text-blue-900">
                Mô tả
              </Label>
              <Textarea
                id="create-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Mô tả ngắn về chủ đề"
                className="border-blue-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <Label htmlFor="create-icon" className="text-blue-900">
                Icon (emoji)
              </Label>
              <Input
                id="create-icon"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                placeholder="🌍"
                className="border-blue-300 focus:border-blue-500 focus:ring-blue-500"
                maxLength={2}
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button
                onClick={handleCreateTopic}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              >
                Tạo chủ đề
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsCreateDialogOpen(false)
                  setFormData({ name: "", description: "", icon: "" })
                }}
                className="border-blue-300 text-blue-700 hover:bg-blue-50"
              >
                Hủy
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-gradient-to-br from-blue-50 to-white border-blue-300">
          <DialogHeader>
            <DialogTitle className="text-2xl bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
              Chỉnh sửa chủ đề
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label htmlFor="edit-name" className="text-blue-900">
                Tên chủ đề
              </Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="border-blue-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <Label htmlFor="edit-description" className="text-blue-900">
                Mô tả
              </Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="border-blue-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <Label htmlFor="edit-icon" className="text-blue-900">
                Icon (emoji)
              </Label>
              <Input
                id="edit-icon"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                className="border-blue-300 focus:border-blue-500 focus:ring-blue-500"
                maxLength={2}
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button
                onClick={handleEditTopic}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              >
                Lưu thay đổi
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditDialogOpen(false)
                  setEditingTopic(null)
                  setFormData({ name: "", description: "", icon: "" })
                }}
                className="border-blue-300 text-blue-700 hover:bg-blue-50"
              >
                Hủy
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
