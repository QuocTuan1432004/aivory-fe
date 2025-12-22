"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "@/components/admin-layout";
import { getCurrentUser } from "@/lib/storage";
import { api, type DictionaryWord } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Plus, Pencil, Trash2, Globe, Languages } from "lucide-react";

type DictionaryMode = "ev" | "ve";

export default function WordsManagementPage() {
  const [user, setUser] = useState<any>(null);
  const [mode, setMode] = useState<DictionaryMode>("ev");
  const [evWords, setEvWords] = useState<DictionaryWord[]>([]);
  const [veWords, setVeWords] = useState<DictionaryWord[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingWord, setEditingWord] = useState<DictionaryWord | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(50);
  const [formData, setFormData] = useState({
    word: "",
    ipa: "",
    pos: "",
    vi_word: "",
    meaning: "",
    pronunciation: "",
    meaning_vi: "",
    part_of_speech: "",
    example: "",
    examples: [] as string[],
    extended_examples: [] as string[],
    synonyms: [] as string[],
    antonyms: [] as string[],
    collocations: [] as string[],
  });
  const router = useRouter();

  useEffect(() => {
    const userData = getCurrentUser();
    if (!userData) {
      router.push("/");
      return;
    }
    if (userData.role !== "admin") {
      router.push("/dashboard");
      return;
    }
    setUser(userData);
    loadEvWords();
    loadVeWords();
  }, [router]);

  const loadEvWords = async () => {
    setLoading(true);
    try {
      console.log("📚 Loading EV words...");
      const data = await api.dictionary.admin.listWords();
      console.log("✅ Received EV data:", data);

      if (Array.isArray(data)) {
        setEvWords(data);
      } else {
        setEvWords([]);
      }
    } catch (error) {
      console.error("❌ Error loading EV words:", error);
      setEvWords([]);
    } finally {
      setLoading(false);
    }
  };

  const loadVeWords = async () => {
    try {
      console.log("📚 Loading VE words...");
      const data = await api.dictionary.admin.listVeWords();
      console.log("✅ Received VE data:", data);

      if (Array.isArray(data)) {
        setVeWords(data);
      } else {
        setVeWords([]);
      }
    } catch (error) {
      console.error("❌ Error loading VE words:", error);
      setVeWords([]);
    }
  };

  const currentWords = mode === "ev" ? evWords : veWords;
  const filteredWords = Array.isArray(currentWords)
    ? currentWords.filter(
        (w) =>
          (w.word && w.word.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (w.meaning_vi &&
            w.meaning_vi.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    : [];

  // Pagination
  const totalPages = Math.ceil(filteredWords.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedWords = filteredWords.slice(startIndex, endIndex);

  // Reset to page 1 when search or mode changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, mode]);

  const handleSave = async () => {
    if (!formData.word || (!formData.meaning && !formData.meaning_vi)) {
      alert("Vui lòng điền đầy đủ thông tin từ và nghĩa");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        // Ensure arrays are properly formatted
        examples: formData.examples.filter((e) => e.trim()),
        extended_examples: formData.extended_examples.filter((e) => e.trim()),
        synonyms: formData.synonyms.filter((s) => s.trim()),
        antonyms: formData.antonyms.filter((a) => a.trim()),
        collocations: formData.collocations.filter((c) => c.trim()),
      };

      if (editingWord) {
        if (mode === "ev") {
          await api.dictionary.admin.updateEvWord(editingWord.id, payload);
        } else {
          await api.dictionary.admin.updateVeWord(editingWord.id, payload);
        }
      } else {
        if (mode === "ev") {
          await api.dictionary.admin.createEvWord(payload);
        } else {
          await api.dictionary.admin.createVeWord(payload);
        }
      }

      setIsDialogOpen(false);
      setEditingWord(null);
      setFormData({
        word: "",
        ipa: "",
        pos: "",
        vi_word: "",
        meaning: "",
        pronunciation: "",
        meaning_vi: "",
        part_of_speech: "",
        example: "",
        examples: [],
        extended_examples: [],
        synonyms: [],
        antonyms: [],
        collocations: [],
      });

      if (mode === "ev") {
        await loadEvWords();
      } else {
        await loadVeWords();
      }
    } catch (error) {
      console.error("Error saving word:", error);
      alert("Không thể lưu từ: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (word: DictionaryWord) => {
    setEditingWord(word);
    setFormData({
      word: word.word,
      ipa: word.ipa || "",
      pos: word.pos || "",
      vi_word: word.vi_word || "",
      meaning: word.meaning || "",
      pronunciation: word.pronunciation || "",
      meaning_vi: word.meaning_vi || "",
      part_of_speech: word.part_of_speech || "",
      example: word.example || "",
      examples: word.examples || [],
      extended_examples: word.extended_examples || [],
      synonyms: word.synonyms || [],
      antonyms: word.antonyms || [],
      collocations: word.collocations || [],
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (wordId: number) => {
    if (confirm("Bạn có chắc muốn xóa từ này?")) {
      setLoading(true);
      try {
        if (mode === "ev") {
          await api.dictionary.admin.deleteEvWord(wordId);
          await loadEvWords();
        } else {
          await api.dictionary.admin.deleteVeWord(wordId);
          await loadVeWords();
        }
      } catch (error) {
        console.error("Error deleting word:", error);
        alert("Không thể xóa từ: " + (error as Error).message);
      } finally {
        setLoading(false);
      }
    }
  };

  if (!user) return null;

  return (
    <AdminLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Quản lý từ điển
            </h1>
            <p className="text-gray-600 mt-2">
              Quản lý từ vựng Anh-Việt và Việt-Anh
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setEditingWord(null);
                  setFormData({
                    word: "",
                    ipa: "",
                    pos: "",
                    vi_word: "",
                    meaning: "",
                    pronunciation: "",
                    meaning_vi: "",
                    part_of_speech: "",
                    example: "",
                    examples: [],
                    extended_examples: [],
                    synonyms: [],
                    antonyms: [],
                    collocations: [],
                  });
                }}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
                disabled={loading}
              >
                <Plus className="w-4 h-4 mr-2" />
                Thêm từ mới
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto bg-white">
              <DialogHeader className="pb-4 border-b sticky top-0 bg-white z-10">
                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
                  {mode === "ev" ? (
                    <Globe className="w-6 h-6 text-blue-600" />
                  ) : (
                    <Languages className="w-6 h-6 text-purple-600" />
                  )}
                  {editingWord ? "Chỉnh sửa từ" : "Thêm từ mới"}
                  <span className="text-sm font-normal text-gray-500">
                    ({mode === "ev" ? "Anh-Việt" : "Việt-Anh"})
                  </span>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-5 py-4">
                {/* Basic Info */}
                {mode === "ve" ? (
                  // VE Mode: vi_word, word (English translation)
                  <>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Từ tiếng Việt <span className="text-red-500">*</span>
                        </label>
                        <Input
                          value={formData.vi_word}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              vi_word: e.target.value,
                            })
                          }
                          placeholder=""
                          className="border-2 border-purple-200 focus:border-purple-500"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          English Translation{" "}
                          <span className="text-red-500">*</span>
                        </label>
                        <Input
                          value={formData.word}
                          onChange={(e) =>
                            setFormData({ ...formData, word: e.target.value })
                          }
                          placeholder=""
                          className="border-2 border-purple-200 focus:border-purple-500"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          IPA (Phát âm)
                        </label>
                        <Input
                          value={formData.ipa || formData.pronunciation}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              ipa: e.target.value,
                              pronunciation: e.target.value,
                            })
                          }
                          placeholder=""
                          className="border-2 border-purple-200 focus:border-purple-500"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          POS (Loại từ)
                        </label>
                        <Input
                          value={formData.pos || formData.part_of_speech}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              pos: e.target.value,
                              part_of_speech: e.target.value,
                            })
                          }
                          placeholder=""
                          className="border-2 border-purple-200 focus:border-purple-500"
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  // EV Mode: word (English), vi_word (Vietnamese translation)
                  <>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          English Word <span className="text-red-500">*</span>
                        </label>
                        <Input
                          value={formData.word}
                          onChange={(e) =>
                            setFormData({ ...formData, word: e.target.value })
                          }
                          placeholder=""
                          className="border-2 border-blue-200 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          IPA (Phát âm)
                        </label>
                        <Input
                          value={formData.ipa || formData.pronunciation}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              ipa: e.target.value,
                              pronunciation: e.target.value,
                            })
                          }
                          placeholder=""
                          className="border-2 border-blue-200 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          POS (Loại từ)
                        </label>
                        <Input
                          value={formData.pos || formData.part_of_speech}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              pos: e.target.value,
                              part_of_speech: e.target.value,
                            })
                          }
                          placeholder=""
                          className="border-2 border-blue-200 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Từ tiếng Việt
                        </label>
                        <Input
                          value={formData.vi_word}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              vi_word: e.target.value,
                            })
                          }
                          placeholder=""
                          className="border-2 border-blue-200 focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* Meaning */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Nghĩa (Meaning) <span className="text-red-500">*</span>
                  </label>
                  <Textarea
                    value={formData.meaning || formData.meaning_vi}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        meaning: e.target.value,
                        meaning_vi: e.target.value,
                      })
                    }
                    placeholder=""
                    rows={2}
                    className={`border-2 ${
                      mode === "ev"
                        ? "border-blue-200 focus:border-blue-500"
                        : "border-purple-200 focus:border-purple-500"
                    }`}
                  />
                </div>

                {/* Examples */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Examples (Ví dụ)
                  </label>
                  <Textarea
                    value={formData.examples?.join("\n") || formData.example}
                    onChange={(e) => {
                      const lines = e.target.value
                        .split("\n")
                        .filter((l) => l.trim());
                      setFormData({
                        ...formData,
                        examples: lines,
                        example: lines[0] || "",
                      });
                    }}
                    placeholder="(Mỗi dòng là một ví dụ)"
                    rows={3}
                    className={`border-2 ${
                      mode === "ev"
                        ? "border-blue-200 focus:border-blue-500"
                        : "border-purple-200 focus:border-purple-500"
                    } font-mono text-sm`}
                  />
                </div>

                {/* Collocations */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Collocations (Cụm từ đi kèm)
                  </label>
                  <Textarea
                    value={
                      Array.isArray(formData.collocations)
                        ? formData.collocations.join(", ")
                        : formData.collocations || ""
                    }
                    onChange={(e) => {
                      // Store as string temporarily during typing
                      setFormData({
                        ...formData,
                        collocations: e.target.value as any,
                      });
                    }}
                    onBlur={(e) => {
                      // Convert to array when field loses focus
                      const items = e.target.value
                        .split(/[,，]/) // Support both regular and full-width comma
                        .map((s) => {
                          let trimmed = s.trim();
                          if (
                            (trimmed.startsWith('"') &&
                              trimmed.endsWith('"')) ||
                            (trimmed.startsWith("'") && trimmed.endsWith("'"))
                          ) {
                            return trimmed.slice(1, -1).trim();
                          }
                          return trimmed;
                        })
                        .filter((s) => s);
                      setFormData({ ...formData, collocations: items });
                    }}
                    placeholder=""
                    rows={2}
                    className={`border-2 ${
                      mode === "ev"
                        ? "border-purple-200 focus:border-purple-500"
                        : "border-purple-200 focus:border-purple-500"
                    } font-mono text-sm`}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Phân cách bằng dấu phẩy
                  </p>
                </div>

                {/* EV Mode Only: Extended fields */}
                {mode === "ev" && (
                  <>
                    {/* Extended Examples */}
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">
                        Extended Examples (Ví dụ mở rộng)
                      </label>
                      <Textarea
                        value={formData.extended_examples?.join("\n") || ""}
                        onChange={(e) => {
                          const lines = e.target.value
                            .split("\n")
                            .filter((l) => l.trim());
                          setFormData({
                            ...formData,
                            extended_examples: lines,
                          });
                        }}
                        placeholder="(Mỗi dòng là một ví dụ)"
                        rows={3}
                        className="border-2 border-blue-200 focus:border-blue-500 font-mono text-sm"
                      />
                    </div>

                    {/* Synonyms & Antonyms */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Synonyms (Từ đồng nghĩa)
                        </label>
                        <Textarea
                          value={
                            Array.isArray(formData.synonyms)
                              ? formData.synonyms.join(", ")
                              : formData.synonyms || ""
                          }
                          onChange={(e) => {
                            // Store as string temporarily during typing
                            setFormData({
                              ...formData,
                              synonyms: e.target.value as any,
                            });
                          }}
                          onBlur={(e) => {
                            // Convert to array when field loses focus
                            const items = e.target.value
                              .split(/[,，]/) // Support both regular and full-width comma
                              .map((s) => {
                                let trimmed = s.trim();
                                if (
                                  (trimmed.startsWith('"') &&
                                    trimmed.endsWith('"')) ||
                                  (trimmed.startsWith("'") &&
                                    trimmed.endsWith("'"))
                                ) {
                                  return trimmed.slice(1, -1).trim();
                                }
                                return trimmed;
                              })
                              .filter((s) => s);
                            setFormData({ ...formData, synonyms: items });
                          }}
                          placeholder=""
                          rows={2}
                          className="border-2 border-green-200 focus:border-green-500 font-mono text-sm"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Phân cách bằng dấu phẩy
                        </p>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-2 block">
                          Antonyms (Từ trái nghĩa)
                        </label>
                        <Textarea
                          value={
                            Array.isArray(formData.antonyms)
                              ? formData.antonyms.join(", ")
                              : formData.antonyms || ""
                          }
                          onChange={(e) => {
                            // Store as string temporarily during typing
                            setFormData({
                              ...formData,
                              antonyms: e.target.value as any,
                            });
                          }}
                          onBlur={(e) => {
                            // Convert to array when field loses focus
                            const items = e.target.value
                              .split(/[,，]/) // Support both regular and full-width comma
                              .map((s) => {
                                let trimmed = s.trim();
                                if (
                                  (trimmed.startsWith('"') &&
                                    trimmed.endsWith('"')) ||
                                  (trimmed.startsWith("'") &&
                                    trimmed.endsWith("'"))
                                ) {
                                  return trimmed.slice(1, -1).trim();
                                }
                                return trimmed;
                              })
                              .filter((s) => s);
                            setFormData({ ...formData, antonyms: items });
                          }}
                          placeholder=""
                          rows={2}
                          className="border-2 border-red-200 focus:border-red-500 font-mono text-sm"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Phân cách bằng dấu phẩy
                        </p>
                      </div>
                    </div>
                  </>
                )}

                <Button
                  onClick={handleSave}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold text-base shadow-lg"
                  disabled={loading}
                >
                  {loading
                    ? "Đang lưu..."
                    : editingWord
                    ? "✓ Cập nhật từ"
                    : "+ Thêm từ mới"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="border-2 border-blue-100 shadow-xl">
          <Tabs
            value={mode}
            onValueChange={(v) => setMode(v as DictionaryMode)}
            className="w-full"
          >
            <div className="border-b bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4">
              <TabsList className="bg-white/80 backdrop-blur">
                <TabsTrigger
                  value="ev"
                  className="data-[state=active]:bg-blue-600 data-[state=active]:text-white flex items-center gap-2"
                >
                  <Globe className="w-4 h-4" />
                  English - Vietnamese
                  <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                    {evWords.length}
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="ve"
                  className="data-[state=active]:bg-purple-600 data-[state=active]:text-white flex items-center gap-2"
                >
                  <Languages className="w-4 h-4" />
                  Vietnamese - English
                  <span className="ml-2 px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">
                    {veWords.length}
                  </span>
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="p-6">
              {/* Search Bar */}
              <div className="mb-6 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Tìm kiếm từ hoặc nghĩa..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 h-12 border-2 border-gray-200 focus:border-blue-500 text-base"
                />
              </div>

              {/* Table */}
              {loading ? (
                <div className="text-center py-16">
                  <div className="inline-block w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <p className="mt-4 text-gray-600">Đang tải dữ liệu...</p>
                </div>
              ) : (
                <TabsContent value={mode} className="mt-0">
                  <div className="overflow-x-auto rounded-lg border-2 border-gray-100">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gradient-to-r from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-150">
                          <TableHead className="font-bold text-gray-700 w-32">
                            Từ
                          </TableHead>
                          <TableHead className="font-bold text-gray-700 w-32">
                            IPA
                          </TableHead>
                          <TableHead className="font-bold text-gray-700 w-24">
                            POS
                          </TableHead>
                          <TableHead className="font-bold text-gray-700">
                            Nghĩa
                          </TableHead>
                          <TableHead className="font-bold text-gray-700">
                            Ví dụ
                          </TableHead>
                          <TableHead className="font-bold text-gray-700 w-32">
                            Synonyms
                          </TableHead>
                          <TableHead className="font-bold text-gray-700 text-center w-28">
                            Hành động
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredWords.length === 0 ? (
                          <TableRow>
                            <TableCell
                              colSpan={7}
                              className="text-center py-16 text-gray-500"
                            >
                              <div className="flex flex-col items-center gap-3">
                                <Search className="w-16 h-16 text-gray-300" />
                                <p className="text-lg font-medium">
                                  Không tìm thấy từ nào
                                </p>
                                <p className="text-sm">
                                  Thử tìm kiếm với từ khóa khác
                                </p>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : (
                          paginatedWords.map((word, index) => (
                            <TableRow
                              key={word.id}
                              className={`${
                                index % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                              } hover:bg-blue-50/50 transition-colors`}
                            >
                              <TableCell className="font-semibold text-blue-700 text-base align-top">
                                {word.word}
                                {word.vi_word && (
                                  <p className="text-xs text-gray-500 mt-1">
                                    {word.vi_word}
                                  </p>
                                )}
                              </TableCell>
                              <TableCell className="text-sm text-gray-600 font-mono align-top">
                                {word.ipa || word.pronunciation || (
                                  <span className="text-gray-400">-</span>
                                )}
                              </TableCell>
                              <TableCell className="align-top">
                                {word.pos || word.part_of_speech ? (
                                  <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-md text-xs font-medium">
                                    {word.pos || word.part_of_speech}
                                  </span>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </TableCell>
                              <TableCell className="max-w-xs align-top">
                                <p className="line-clamp-2 text-gray-800">
                                  {word.meaning || word.meaning_vi}
                                </p>
                              </TableCell>
                              <TableCell className="max-w-md align-top">
                                {word.examples && word.examples.length > 0 ? (
                                  <div className="space-y-1">
                                    {word.examples.slice(0, 2).map((ex, i) => (
                                      <p
                                        key={i}
                                        className="text-sm text-gray-600 italic"
                                      >
                                        "{ex}"
                                      </p>
                                    ))}
                                    {word.examples.length > 2 && (
                                      <p className="text-xs text-gray-400">
                                        +{word.examples.length - 2} more...
                                      </p>
                                    )}
                                  </div>
                                ) : word.example ? (
                                  <p className="text-sm text-gray-600 italic">
                                    "{word.example}"
                                  </p>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </TableCell>
                              <TableCell className="align-top">
                                {word.synonyms && word.synonyms.length > 0 ? (
                                  <div className="flex flex-wrap gap-1">
                                    {word.synonyms.slice(0, 3).map((syn, i) => (
                                      <span
                                        key={i}
                                        className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs"
                                      >
                                        {syn}
                                      </span>
                                    ))}
                                    {word.synonyms.length > 3 && (
                                      <span className="text-xs text-gray-400">
                                        +{word.synonyms.length - 3}
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </TableCell>
                              <TableCell className="align-top">
                                <div className="flex gap-2 justify-center">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEdit(word)}
                                    disabled={loading}
                                    className="border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-400"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleDelete(word.id)}
                                    disabled={loading}
                                    className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-400"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                      <div className="text-sm text-gray-600">
                        Hiển thị{" "}
                        <span className="font-semibold">{startIndex + 1}</span>{" "}
                        -{" "}
                        <span className="font-semibold">
                          {Math.min(endIndex, filteredWords.length)}
                        </span>{" "}
                        trong tổng số{" "}
                        <span className="font-semibold">
                          {filteredWords.length}
                        </span>{" "}
                        từ
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(1)}
                          disabled={currentPage === 1}
                          className="border-blue-200"
                        >
                          Đầu
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(currentPage - 1)}
                          disabled={currentPage === 1}
                          className="border-blue-200"
                        >
                          Trước
                        </Button>
                        <div className="flex items-center gap-1">
                          {Array.from(
                            { length: Math.min(5, totalPages) },
                            (_, i) => {
                              let pageNum;
                              if (totalPages <= 5) {
                                pageNum = i + 1;
                              } else if (currentPage <= 3) {
                                pageNum = i + 1;
                              } else if (currentPage >= totalPages - 2) {
                                pageNum = totalPages - 4 + i;
                              } else {
                                pageNum = currentPage - 2 + i;
                              }
                              return (
                                <Button
                                  key={pageNum}
                                  variant={
                                    currentPage === pageNum
                                      ? "default"
                                      : "outline"
                                  }
                                  size="sm"
                                  onClick={() => setCurrentPage(pageNum)}
                                  className={
                                    currentPage === pageNum
                                      ? "bg-blue-600 hover:bg-blue-700"
                                      : "border-blue-200"
                                  }
                                >
                                  {pageNum}
                                </Button>
                              );
                            }
                          )}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(currentPage + 1)}
                          disabled={currentPage === totalPages}
                          className="border-blue-200"
                        >
                          Sau
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(totalPages)}
                          disabled={currentPage === totalPages}
                          className="border-blue-200"
                        >
                          Cuối
                        </Button>
                      </div>
                    </div>
                  )}
                </TabsContent>
              )}
            </div>
          </Tabs>
        </Card>
      </div>
    </AdminLayout>
  );
}
