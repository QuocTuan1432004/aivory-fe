"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "@/components/admin-layout";
import { getCurrentUser } from "@/lib/storage";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, FileText, Trash2, AlertTriangle } from "lucide-react";
import api, { type RagDocument, type TrainingFile } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function DocumentsManagementPage() {
  const [user, setUser] = useState<any>(null);
  const [chatDocuments, setChatDocuments] = useState<RagDocument[]>([]);
  const [trainingFiles, setTrainingFiles] = useState<TrainingFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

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
    loadDocuments();
  }, [router]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const [chatDocs, trainingData] = await Promise.all([
        api.rag.listFiles(),
        api.rag.admin.listTrainingFiles(),
      ]);
      setChatDocuments(chatDocs.files);
      setTrainingFiles(trainingData.files);
    } catch (error) {
      console.error("Failed to load documents:", error);
      toast({
        title: "Lỗi",
        description: "Không thể tải danh sách tài liệu",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChatPdfUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const ext = file.name.toLowerCase();
    if (!ext.endsWith(".pdf") && !ext.endsWith(".docx")) {
      toast({
        title: "Lỗi",
        description: "Chỉ hỗ trợ file PDF và DOCX",
        variant: "destructive",
      });
      return;
    }

    try {
      setUploading(true);
      await api.rag.admin.uploadDocument(file);
      toast({
        title: "Thành công",
        description: `Đã upload ${file.name}`,
      });
      loadDocuments();
    } catch (error: any) {
      console.error("Upload failed:", error);
      toast({
        title: "Lỗi",
        description: error.message || "Không thể upload file",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleTrainingUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const ext = file.name.toLowerCase();
    const allowed = [".pdf", ".txt", ".docx", ".md", ".csv", ".html", ".htm"];
    if (!allowed.some((e) => ext.endsWith(e))) {
      toast({
        title: "Lỗi",
        description: "Hỗ trợ: PDF, TXT, DOCX, MD, CSV, HTML",
        variant: "destructive",
      });
      return;
    }

    try {
      setUploading(true);
      await api.rag.admin.uploadTraining(file);
      toast({
        title: "Thành công",
        description: `Đã upload training data: ${file.name}`,
      });
      loadDocuments();
    } catch (error: any) {
      console.error("Upload failed:", error);
      toast({
        title: "Lỗi",
        description: error.message || "Không thể upload file",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDeleteChatDoc = async (docId: number) => {
    if (!confirm("Bạn có chắc muốn xóa tài liệu này?")) return;

    try {
      await api.rag.admin.deleteDocument(docId);
      toast({
        title: "Thành công",
        description: "Đã xóa tài liệu",
      });
      loadDocuments();
    } catch (error: any) {
      console.error("Delete failed:", error);
      toast({
        title: "Lỗi",
        description: error.message || "Không thể xóa tài liệu",
        variant: "destructive",
      });
    }
  };

  const handleDeleteTrainingFile = async (filename: string) => {
    if (!confirm(`Bạn có chắc muốn xóa ${filename}?`)) return;

    try {
      await api.rag.admin.deleteTrainingFile(filename);
      toast({
        title: "Thành công",
        description: "Đã xóa training file",
      });
      loadDocuments();
    } catch (error: any) {
      console.error("Delete failed:", error);
      toast({
        title: "Lỗi",
        description: error.message || "Không thể xóa file",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAllTraining = async () => {
    if (!confirm("⚠️ CẢNH BÁO: Xóa toàn bộ training data? Không thể hoàn tác!"))
      return;
    if (!confirm("Bạn có CHẮC CHẮN muốn xóa tất cả training data?")) return;

    try {
      await api.rag.admin.deleteAllTraining(true);
      toast({
        title: "Thành công",
        description: "Đã xóa toàn bộ training data",
      });
      loadDocuments();
    } catch (error: any) {
      console.error("Delete all failed:", error);
      toast({
        title: "Lỗi",
        description: error.message || "Không thể xóa training data",
        variant: "destructive",
      });
    }
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "N/A";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("vi-VN");
  };

  if (!user) return null;

  return (
    <AdminLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Quản lý tài liệu RAG</h1>
          <p className="text-muted-foreground mt-2">
            Quản lý Chat PDF và Training Data cho hệ thống AI
          </p>
        </div>

        <Tabs defaultValue="chat-pdf" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="chat-pdf">
              <FileText className="w-4 h-4 mr-2" />
              Chat PDF ({chatDocuments.length})
            </TabsTrigger>
            <TabsTrigger value="training">
              <Upload className="w-4 h-4 mr-2" />
              Training Data ({trainingFiles.length})
            </TabsTrigger>
          </TabsList>

          {/* Chat PDF Tab */}
          <TabsContent value="chat-pdf" className="space-y-4">
            <Card className="p-6">
              <div className="mb-6">
                <label htmlFor="chat-pdf-upload">
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-500 cursor-pointer transition-colors">
                    <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-lg font-medium mb-2">Upload Chat PDF</p>
                    <p className="text-sm text-muted-foreground">
                      User có thể chat với PDF này. Hỗ trợ: PDF, DOCX
                    </p>
                    <input
                      id="chat-pdf-upload"
                      type="file"
                      accept=".pdf,.docx"
                      onChange={handleChatPdfUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </div>
                </label>
              </div>

              {loading ? (
                <div className="text-center py-12 text-muted-foreground">
                  Đang tải...
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">
                      Danh sách Chat PDF
                    </h3>
                    <Button onClick={loadDocuments} variant="outline" size="sm">
                      Làm mới
                    </Button>
                  </div>

                  {chatDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-4 border rounded-xl hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <FileText className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{doc.filename}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatFileSize(doc.size)} •{" "}
                            {formatDate(doc.uploadedAt)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Collection: {doc.collection}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteChatDoc(doc.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}

                  {chatDocuments.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      Chưa có Chat PDF nào
                    </div>
                  )}
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Training Data Tab */}
          <TabsContent value="training" className="space-y-4">
            <Card className="p-6">
              <div className="mb-6">
                <label htmlFor="training-upload">
                  <div className="border-2 border-dashed border-purple-300 rounded-xl p-8 text-center hover:border-purple-500 cursor-pointer transition-colors bg-purple-50">
                    <Upload className="w-12 h-12 mx-auto mb-4 text-purple-400" />
                    <p className="text-lg font-medium mb-2 text-purple-900">
                      Upload Training Data
                    </p>
                    <p className="text-sm text-purple-700">
                      Kiến thức cho Chat Agent. Hỗ trợ: PDF, TXT, DOCX, MD, CSV,
                      HTML
                    </p>
                    <p className="text-xs text-purple-600 mt-2">
                      ⚠️ User không nhìn thấy file này, chỉ dùng để trả lời câu
                      hỏi
                    </p>
                    <input
                      id="training-upload"
                      type="file"
                      accept=".pdf,.txt,.docx,.md,.csv,.html,.htm"
                      onChange={handleTrainingUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </div>
                </label>
              </div>

              {loading ? (
                <div className="text-center py-12 text-muted-foreground">
                  Đang tải...
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">
                      Training Files (global_knowledge)
                    </h3>
                    <div className="flex gap-2">
                      <Button
                        onClick={loadDocuments}
                        variant="outline"
                        size="sm"
                      >
                        Làm mới
                      </Button>
                      {trainingFiles.length > 0 && (
                        <Button
                          onClick={handleDeleteAllTraining}
                          variant="destructive"
                          size="sm"
                        >
                          <AlertTriangle className="w-4 h-4 mr-2" />
                          Xóa tất cả
                        </Button>
                      )}
                    </div>
                  </div>

                  {trainingFiles.map((file) => (
                    <div
                      key={file.filename}
                      className="flex items-center justify-between p-4 border rounded-xl hover:bg-purple-50 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                          <FileText className="w-6 h-6 text-purple-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{file.filename}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatFileSize(file.size_bytes)} •{" "}
                            {formatDate(file.uploaded_at)}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteTrainingFile(file.filename)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}

                  {trainingFiles.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      Chưa có training data nào
                    </div>
                  )}
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
