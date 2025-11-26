"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import AdminLayout from "@/components/admin-layout"
import { getCurrentUser, getAllDictionaryWords } from "@/lib/storage"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Plus, Pencil, Trash2 } from "lucide-react"

export default function WordsManagementPage() {
  const [user, setUser] = useState<any>(null)
  const [words, setWords] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingWord, setEditingWord] = useState<any>(null)
  const [formData, setFormData] = useState({
    word: "",
    pronunciation: "",
    meaning: "",
    example: "",
    level: "A1",
  })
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
    setWords(getAllDictionaryWords())
  }, [router])

  const filteredWords = words.filter(
    (w) =>
      w.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.meaning.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleSave = () => {
    if (!formData.word || !formData.meaning) {
      alert("Vui lòng điền đầy đủ thông tin")
      return
    }

    let updatedWords
    if (editingWord) {
      updatedWords = words.map((w) => (w.id === editingWord.id ? { ...editingWord, ...formData } : w))
    } else {
      const newWord = {
        id: Date.now().toString(),
        ...formData,
        createdAt: new Date().toISOString(),
      }
      updatedWords = [...words, newWord]
    }

    setWords(updatedWords)
    localStorage.setItem("language_learning_dictionary", JSON.stringify(updatedWords))
    setIsDialogOpen(false)
    setEditingWord(null)
    setFormData({ word: "", pronunciation: "", meaning: "", example: "", level: "A1" })
  }

  const handleEdit = (word: any) => {
    setEditingWord(word)
    setFormData({
      word: word.word,
      pronunciation: word.pronunciation,
      meaning: word.meaning,
      example: word.example || "",
      level: word.level || "A1",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (wordId: string) => {
    if (confirm("Bạn có chắc muốn xóa từ này?")) {
      const updatedWords = words.filter((w) => w.id !== wordId)
      setWords(updatedWords)
      localStorage.setItem("language_learning_dictionary", JSON.stringify(updatedWords))
    }
  }

  if (!user) return null

  return (
    <AdminLayout user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Quản lý từ điển</h1>
            <p className="text-muted-foreground mt-2">Bảng CRUD và tìm kiếm từ vựng</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setEditingWord(null)
                  setFormData({ word: "", pronunciation: "", meaning: "", example: "", level: "A1" })
                }}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Thêm từ mới
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[525px] bg-gradient-to-br from-blue-50 via-white to-indigo-50 border-2 border-blue-200">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {editingWord ? "Chỉnh sửa từ" : "Thêm từ mới"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Từ</label>
                  <Input
                    value={formData.word}
                    onChange={(e) => setFormData({ ...formData, word: e.target.value })}
                    placeholder="Nhập từ..."
                    className="border-blue-200 focus:border-blue-400 focus:ring-blue-400"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Phát âm</label>
                  <Input
                    value={formData.pronunciation}
                    onChange={(e) => setFormData({ ...formData, pronunciation: e.target.value })}
                    placeholder="/prəˌnʌnsiˈeɪʃn/"
                    className="border-blue-200 focus:border-blue-400 focus:ring-blue-400"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Nghĩa</label>
                  <Textarea
                    value={formData.meaning}
                    onChange={(e) => setFormData({ ...formData, meaning: e.target.value })}
                    placeholder="Nhập nghĩa..."
                    className="border-blue-200 focus:border-blue-400 focus:ring-blue-400"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Ví dụ</label>
                  <Textarea
                    value={formData.example}
                    onChange={(e) => setFormData({ ...formData, example: e.target.value })}
                    placeholder="Nhập ví dụ..."
                    className="border-blue-200 focus:border-blue-400 focus:ring-blue-400"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Trình độ</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    className="w-full border-2 border-blue-200 rounded-lg px-3 py-2 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400 bg-white"
                  >
                    <option value="A1">A1</option>
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B2">B2</option>
                    <option value="C1">C1</option>
                    <option value="C2">C2</option>
                  </select>
                </div>
                <Button
                  onClick={handleSave}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold"
                >
                  Lưu
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm từ vựng..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Từ</TableHead>
                  <TableHead>Phát âm</TableHead>
                  <TableHead>Nghĩa</TableHead>
                  <TableHead>Trình độ</TableHead>
                  <TableHead className="text-right">Hành động</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWords.map((w) => (
                  <TableRow key={w.id}>
                    <TableCell className="font-medium">{w.word}</TableCell>
                    <TableCell className="text-muted-foreground">{w.pronunciation}</TableCell>
                    <TableCell className="max-w-xs truncate">{w.meaning}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">{w.level}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(w)}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(w.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredWords.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">Không tìm thấy từ nào</div>
          )}
        </Card>
      </div>
    </AdminLayout>
  )
}
