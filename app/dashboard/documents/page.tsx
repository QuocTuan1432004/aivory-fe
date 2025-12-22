"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCurrentUser } from "@/lib/storage";
import { FileText, Search, MessageCircle, Send, Eye } from "lucide-react";
import api, { type RagDocument } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function DocumentsPage() {
  const [user, setUser] = useState<any>(null);
  const [documents, setDocuments] = useState<RagDocument[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<RagDocument | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [strategy, setStrategy] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.push("/");
      return;
    }
    setUser(currentUser);
    loadDocuments();
  }, [router]);

  const loadDocuments = async () => {
    try {
      setLoadingDocs(true);
      const response = await api.rag.listFiles();
      setDocuments(response.files);
    } catch (error) {
      console.error("Failed to load documents:", error);
      toast({
        title: "Lỗi",
        description: "Không thể tải danh sách tài liệu",
        variant: "destructive",
      });
    } finally {
      setLoadingDocs(false);
    }
  };

  const filteredDocs = documents.filter((doc) =>
    doc.filename.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleViewFile = async (doc: RagDocument) => {
    try {
      const blob = await api.rag.viewFile(doc.id);
      const url = window.URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch (error) {
      console.error("Failed to view file:", error);
      toast({
        title: "Lỗi",
        description: "Không thể mở file",
        variant: "destructive",
      });
    }
  };

  const handleAskQuestion = async () => {
    if (!question.trim() || !selectedDoc || loading) return;

    setLoading(true);
    setAnswer("");
    setStrategy(null);
    try {
      // Always use hybrid mode for best results
      const response = await api.rag.askDocument(
        selectedDoc.id,
        question,
        true
      );
      console.log("📦 RAG Response:", response);

      // Handle different response formats
      let answerText = "";
      if (typeof response.answer === "string") {
        answerText = response.answer;
      } else if (response.answer && typeof response.answer === "object") {
        // If answer is an object, try to extract text or stringify
        answerText =
          response.answer.answer || JSON.stringify(response.answer, null, 2);
      } else {
        answerText = String(response.answer || "Không có câu trả lời");
      }

      setAnswer(answerText);
      setStrategy(response.strategy || null);
    } catch (error: any) {
      console.error("Error asking question:", error);
      toast({
        title: "Lỗi",
        description: error.message || "Không thể xử lý câu hỏi",
        variant: "destructive",
      });
      setAnswer(
        "Xin lỗi, không thể trả lời câu hỏi của bạn. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "N/A";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  if (!user) return null;

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-blue-900 mb-2">
            Tài liệu học tập
          </h1>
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
              {loadingDocs ? (
                <div className="text-center py-8">
                  <p className="text-blue-600 text-sm">Đang tải...</p>
                </div>
              ) : filteredDocs.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-blue-300 mx-auto mb-2" />
                  <p className="text-blue-600 text-sm">
                    {searchQuery
                      ? "Không tìm thấy tài liệu"
                      : "Chưa có tài liệu nào"}
                  </p>
                </div>
              ) : (
                filteredDocs.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => {
                      setSelectedDoc(doc);
                      setAnswer("");
                      setQuestion("");
                      setStrategy(null);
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
                        <p className="font-semibold text-blue-900 truncate">
                          {doc.filename}
                        </p>
                        <p className="text-xs text-blue-600 mt-1">
                          {formatFileSize(doc.size)} •{" "}
                          {new Date(doc.uploadedAt).toLocaleDateString("vi-VN")}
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
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-blue-900 mb-2">
                      {selectedDoc.filename}
                    </h2>
                    <p className="text-sm text-blue-600">
                      {formatFileSize(selectedDoc.size)} • Tải lên:{" "}
                      {new Date(selectedDoc.uploadedAt).toLocaleDateString(
                        "vi-VN"
                      )}
                    </p>
                    <p className="text-xs text-blue-500 mt-1">
                      Collection: {selectedDoc.collection}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleViewFile(selectedDoc)}
                    variant="outline"
                    className="border-blue-300 text-blue-700 hover:bg-blue-50"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Xem file
                  </Button>
                </div>

                {/* RAG Q&A Section */}
                <div className="border-t-2 border-blue-200 pt-6">
                  <h3 className="font-semibold text-blue-900 mb-4 flex items-center gap-2">
                    <MessageCircle className="w-5 h-5" />
                    Chat với PDF
                  </h3>

                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Đặt câu hỏi về nội dung tài liệu..."
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && !loading && handleAskQuestion()
                        }
                        className="border-blue-200"
                        disabled={loading}
                      />
                      <Button
                        onClick={handleAskQuestion}
                        disabled={loading || !question.trim()}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        {loading ? (
                          <span className="animate-spin">⏳</span>
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </Button>
                    </div>

                    {answer && (
                      <div className="space-y-2">
                        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                          <div className="flex items-start justify-between mb-2">
                            <p className="text-sm font-semibold text-green-900 flex items-center gap-2">
                              <MessageCircle className="w-4 h-4" />
                              Câu trả lời:
                            </p>
                            {strategy && (
                              <span
                                className={`text-xs px-2 py-1 rounded-full font-medium ${
                                  strategy === "pdf_only"
                                    ? "bg-blue-100 text-blue-700"
                                    : strategy === "pdf_partial"
                                    ? "bg-purple-100 text-purple-700"
                                    : strategy === "global_only"
                                    ? "bg-orange-100 text-orange-700"
                                    : "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {strategy === "pdf_only"
                                  ? "📄 Từ PDF"
                                  : strategy === "pdf_partial"
                                  ? "📄+🌐 PDF + Kiến thức chung"
                                  : strategy === "global_only"
                                  ? "🌐 Kiến thức chung"
                                  : strategy}
                              </span>
                            )}
                          </div>
                          <p className="text-green-800 whitespace-pre-wrap leading-relaxed">
                            {answer}
                          </p>
                        </div>
                      </div>
                    )}

                    {loading && (
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                        <p className="text-blue-700">
                          Đang tìm kiếm câu trả lời...
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-96">
                <div className="text-center">
                  <FileText className="w-16 h-16 text-blue-300 mx-auto mb-4" />
                  <p className="text-blue-700 font-medium">
                    Chọn một tài liệu để chat với AI
                  </p>
                  <p className="text-blue-600 text-sm mt-2">
                    Bạn có thể đặt câu hỏi về nội dung PDF và nhận câu trả lời
                    từ AI
                  </p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
