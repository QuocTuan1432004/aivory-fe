"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Trash2, Edit2, Search } from "lucide-react";
import { api, type DictionaryWord } from "@/lib/api";

export default function DictionaryManagementTab() {
  const [words, setWords] = useState<DictionaryWord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    word: "",
    meaning_vi: "",
    pronunciation: "",
    part_of_speech: "",
    example: "",
    cefr_level: "A1" as "A1" | "A2" | "B1" | "B2" | "C1" | "C2",
  });

  useEffect(() => {
    console.log("DictionaryManagementTab mounted, loading words...");
    loadWords();
  }, []);

  const loadWords = async () => {
    setLoading(true);
    try {
      console.log("📚 Loading words from API...");
      const data = await api.dictionary.admin.listWords();
      console.log("✅ Received words data:", data);
      console.log("📊 Number of words:", data?.length || 0);
      if (data && Array.isArray(data)) {
        setWords(data);
        console.log("✅ Words state updated with", data.length, "words");
      } else {
        console.error("❌ Invalid data format:", typeof data);
      }
    } catch (error) {
      console.error("❌ Error loading words:", error);
      alert("Không thể tải danh sách từ: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.word || !formData.meaning_vi) {
      alert("Vui lòng nhập từ và nghĩa");
      return;
    }

    setLoading(true);
    try {
      if (editingId) {
        await api.dictionary.admin.updateEvWord(editingId, formData);
        setEditingId(null);
      } else {
        await api.dictionary.admin.createEvWord(formData);
      }

      setFormData({
        word: "",
        meaning_vi: "",
        pronunciation: "",
        part_of_speech: "",
        example: "",
        cefr_level: "A1",
      });
      setShowForm(false);
      await loadWords();
    } catch (error) {
      console.error("Error saving word:", error);
      alert("Không thể lưu từ");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (word: DictionaryWord) => {
    setFormData({
      word: word.word,
      meaning_vi: word.meaning_vi,
      pronunciation: word.pronunciation || "",
      part_of_speech: word.part_of_speech || "",
      example: word.example || "",
      cefr_level: word.cefr_level,
    });
    setEditingId(word.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Bạn có chắc muốn xóa từ này?")) {
      setLoading(true);
      try {
        await api.dictionary.admin.deleteEvWord(id);
        await loadWords();
      } catch (error) {
        console.error("Error deleting word:", error);
        alert("Không thể xóa từ");
      } finally {
        setLoading(false);
      }
    }
  };

  const filteredWords = words.filter(
    (word) =>
      word.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
      word.meaning_vi.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản lý từ điển</h1>
          <p className="text-muted-foreground mt-2">
            Thêm, sửa, xóa từ vựng trong hệ thống
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm từ mới
        </Button>
      </div>

      {showForm && (
        <Card className="p-6 border-blue-200">
          <h3 className="text-lg font-semibold mb-4">
            {editingId ? "Chỉnh sửa từ" : "Thêm từ mới"}
          </h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Từ tiếng Anh *</Label>
              <Input
                value={formData.word}
                onChange={(e) =>
                  setFormData({ ...formData, word: e.target.value })
                }
                placeholder="cat"
                className="border-blue-200"
              />
            </div>
            <div>
              <Label>Nghĩa tiếng Việt *</Label>
              <Input
                value={formData.meaning_vi}
                onChange={(e) =>
                  setFormData({ ...formData, meaning_vi: e.target.value })
                }
                placeholder="con mèo"
                className="border-blue-200"
              />
            </div>
            <div>
              <Label>Phiên âm</Label>
              <Input
                value={formData.pronunciation}
                onChange={(e) =>
                  setFormData({ ...formData, pronunciation: e.target.value })
                }
                placeholder="/kæt/"
                className="border-blue-200"
              />
            </div>
            <div>
              <Label>Loại từ</Label>
              <Input
                value={formData.part_of_speech}
                onChange={(e) =>
                  setFormData({ ...formData, part_of_speech: e.target.value })
                }
                placeholder="noun"
                className="border-blue-200"
              />
            </div>
            <div>
              <Label>Cấp độ CEFR</Label>
              <Select
                value={formData.cefr_level}
                onValueChange={(value: any) =>
                  setFormData({ ...formData, cefr_level: value })
                }
              >
                <SelectTrigger className="border-blue-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A1">A1</SelectItem>
                  <SelectItem value="A2">A2</SelectItem>
                  <SelectItem value="B1">B1</SelectItem>
                  <SelectItem value="B2">B2</SelectItem>
                  <SelectItem value="C1">C1</SelectItem>
                  <SelectItem value="C2">C2</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Label>Ví dụ</Label>
              <Textarea
                value={formData.example}
                onChange={(e) =>
                  setFormData({ ...formData, example: e.target.value })
                }
                placeholder="I have a cat."
                className="border-blue-200"
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button
              onClick={handleSubmit}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {editingId ? "Cập nhật" : "Thêm"}
            </Button>
            <Button
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setFormData({
                  word: "",
                  meaning_vi: "",
                  pronunciation: "",
                  part_of_speech: "",
                  example: "",
                  cefr_level: "A1",
                });
              }}
              variant="outline"
              className="flex-1"
            >
              Hủy
            </Button>
          </div>
        </Card>
      )}

      <Card className="p-6 border-blue-200">
        <div className="mb-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Tìm kiếm từ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 border-blue-200"
          />
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="text-center py-8 text-blue-600">Đang tải...</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold">Từ</th>
                  <th className="text-left py-3 px-4 font-semibold">Nghĩa</th>
                  <th className="text-left py-3 px-4 font-semibold">
                    Phiên âm
                  </th>
                  <th className="text-left py-3 px-4 font-semibold">Loại</th>
                  <th className="text-left py-3 px-4 font-semibold">Ví dụ</th>
                  <th className="text-left py-3 px-4 font-semibold">Cấp độ</th>
                  <th className="text-left py-3 px-4 font-semibold">
                    Hành động
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredWords.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-gray-500">
                      Không tìm thấy từ nào
                    </td>
                  </tr>
                ) : (
                  filteredWords.map((word) => (
                    <tr key={word.id} className="border-b hover:bg-blue-50">
                      <td className="py-3 px-4 font-medium">{word.word}</td>
                      <td className="py-3 px-4">{word.meaning_vi}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {word.pronunciation || "-"}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {word.part_of_speech || "-"}
                      </td>
                      <td
                        className="py-3 px-4 text-sm text-gray-600 max-w-xs truncate"
                        title={word.example}
                      >
                        {word.example || "-"}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold">
                          {word.cefr_level}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(word)}
                            disabled={loading}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(word.id)}
                            disabled={loading}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}
