"use client";

import type React from "react";

import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  CheckCircle,
  AlertCircle,
  Lightbulb,
  Copy,
  RotateCcw,
  Send,
  Bot,
  User,
} from "lucide-react";

interface GrammarAnalysis {
  original: string;
  corrected: string;
  errors: Array<{
    type: string;
    issue: string;
    suggestion: string;
    explanation: string;
  }>;
  score: number;
  tips: string[];
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export default function GrammarChecker() {
  const [input, setInput] = useState("");
  const [analysis, setAnalysis] = useState<GrammarAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    try {
      // Call backend API instead of using Vercel AI
      const { api } = await import("@/lib/api");
      const response = await api.grammar.check({ text: input });

      console.log("📝 Grammar Check Response:", response);

      // Handle error response
      if (response.error) {
        setAnalysis({
          original: input,
          corrected: input,
          errors: [
            {
              type: "Lỗi",
              issue: response.error,
              suggestion: "",
              explanation: "",
            },
          ],
          score: 0,
          tips: [response.error],
        });
        return;
      }

      // Check if the sentence is correct (original === corrected)
      const isCorrect = input.trim() === response.corrected_text?.trim();

      // Build errors array from suggestions
      const errors = isCorrect
        ? []
        : (response.suggestions || []).map((suggestion: any) => ({
            type: "Lỗi ngữ pháp",
            issue: suggestion.message || "Câu bị sai ngữ pháp",
            suggestion:
              suggestion.replacements?.join(" hoặc ") ||
              response.corrected_text,
            explanation: suggestion.context || "",
          }));

      // Calculate score based on detected_errors and confidence_score
      const errorCount = response.detected_errors || errors.length;
      const calculatedScore = response.confidence_score
        ? Math.round(response.confidence_score * 100)
        : isCorrect
        ? 100
        : Math.max(50, 100 - errorCount * 10);

      // Parse explanation
      let tipsArray: string[] = [];
      if (isCorrect) {
        tipsArray = ["✅ Câu này đúng ngữ pháp! Tuyệt vời!"];
      } else if (Array.isArray(response.explanation)) {
        tipsArray = response.explanation;
      } else if (typeof response.explanation === "string") {
        try {
          const parsed = JSON.parse(response.explanation);
          tipsArray = Array.isArray(parsed) ? parsed : [response.explanation];
        } catch {
          tipsArray = [response.explanation];
        }
      } else {
        tipsArray = ["Đã phát hiện lỗi ngữ pháp"];
      }

      setAnalysis({
        original: input,
        corrected: response.corrected_text || input,
        errors: errors,
        score: calculatedScore,
        tips: tipsArray,
      });
    } catch (error: any) {
      console.error("Error analyzing grammar:", error);
      setAnalysis({
        original: input,
        corrected: input,
        errors: [
          {
            type: "Error",
            issue: "API Error",
            suggestion: error.message || "Unable to connect to server",
            explanation: "Please check your internet connection and try again",
          },
        ],
        score: 0,
        tips: ["Unable to analyze. Please try again later."],
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleReset = () => {
    setInput("");
    setAnalysis(null);
    setChatMessages([]);
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMessage = chatInput;
    setChatInput("");
    setChatMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage },
    ]);
    setChatLoading(true);

    try {
      const { api } = await import("@/lib/api");
      const response = await api.chat.send({
        message: userMessage,
        mode: "grammar",
      });

      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: response.response },
      ]);
    } catch (error: any) {
      console.error("Error sending chat message:", error);
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <Card className="p-6 border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-4">
            Nhập câu để kiểm tra
          </h3>
          <form onSubmit={handleAnalyze} className="space-y-4">
            <Textarea
              placeholder="Nhập câu tiếng Anh cần kiểm tra..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="border-blue-200 min-h-32"
            />
            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                {loading ? "Đang phân tích..." : "Phân tích"}
              </Button>
              <Button
                type="button"
                onClick={handleReset}
                variant="outline"
                className="border-blue-200 text-blue-600 hover:bg-blue-50 bg-transparent"
              >
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <div>
        {analysis ? (
          <div className="space-y-4">
            {/* Grammar Status */}
            <Card className="p-6 border-blue-200">
              <div className="flex items-center gap-3">
                {analysis.errors.length === 0 ? (
                  <>
                    <CheckCircle className="w-8 h-8 text-green-600" />
                    <div>
                      <h3 className="font-semibold text-green-900 text-lg">
                        Đúng ngữ pháp!
                      </h3>
                      <p className="text-green-700 text-sm">
                        Câu của bạn không có lỗi ngữ pháp
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-8 h-8 text-red-600" />
                    <div>
                      <h3 className="font-semibold text-red-900 text-lg">
                        Sai ngữ pháp!
                      </h3>
                      <p className="text-red-700 text-sm">
                        Đã phát hiện {analysis.errors.length} lỗi ngữ pháp
                      </p>
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* Corrected Sentence */}
            {analysis.errors.length > 0 && (
              <Card className="p-6 border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  Câu đã sửa
                </h3>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200 mb-3">
                  <p className="text-green-900">{analysis.corrected}</p>
                </div>
                <Button
                  onClick={() => handleCopy(analysis.corrected)}
                  variant="outline"
                  size="sm"
                  className="border-green-200 text-green-600 hover:bg-green-50 bg-transparent"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Sao chép
                </Button>
              </Card>
            )}

            {/* Errors */}
            {analysis.errors && analysis.errors.length > 0 && (
              <Card className="p-6 border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  Lỗi tìm thấy ({analysis.errors.length})
                </h3>
                <div className="space-y-3">
                  {analysis.errors.map((error, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-red-50 rounded-lg border border-red-200"
                    >
                      <p className="font-medium text-red-900 text-sm">
                        {error.type}
                      </p>
                      <p className="text-red-700 text-sm mt-1">{error.issue}</p>
                      <p className="text-green-700 text-sm mt-2">
                        Gợi ý: {error.suggestion}
                      </p>
                      <p className="text-blue-700 text-xs mt-2 italic">
                        {error.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Tips - CHỈ HIỂN THỊ KHI CÂU SAI */}
            {analysis.errors.length > 0 && analysis.tips.length > 0 && (
              <Card className="p-6 border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-600" />
                  Mẹo học tập
                </h3>
                <div className="space-y-2">
                  {analysis.tips.map((tip, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-yellow-50 rounded-lg border border-yellow-200"
                    >
                      <p className="text-yellow-900 text-sm">{tip}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Chat Section */}
            <Card className="p-6 border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-4 flex items-center gap-2">
                <Bot className="w-5 h-5 text-blue-600" />
                Chat với AI về ngữ pháp
              </h3>

              <div className="space-y-4">
                {/* Chat Messages */}
                <div className="h-64 overflow-y-auto space-y-3 p-4 bg-blue-50/50 rounded-lg border border-blue-100">
                  {chatMessages.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-blue-600 text-sm">
                      Hỏi AI về các lỗi ngữ pháp của bạn
                    </div>
                  ) : (
                    <>
                      {chatMessages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`flex gap-3 ${
                            msg.role === "user"
                              ? "justify-end"
                              : "justify-start"
                          }`}
                        >
                          {msg.role === "assistant" && (
                            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                              <Bot className="w-5 h-5 text-white" />
                            </div>
                          )}
                          <div
                            className={`max-w-[80%] p-3 rounded-lg ${
                              msg.role === "user"
                                ? "bg-blue-600 text-white"
                                : "bg-white border border-blue-200 text-blue-900"
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap">
                              {msg.content}
                            </p>
                          </div>
                          {msg.role === "user" && (
                            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                              <User className="w-5 h-5 text-white" />
                            </div>
                          )}
                        </div>
                      ))}
                      <div ref={chatEndRef} />
                    </>
                  )}
                </div>

                {/* Chat Input */}
                <form onSubmit={handleSendChatMessage} className="flex gap-2">
                  <Input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Hỏi về lỗi ngữ pháp..."
                    disabled={chatLoading}
                    className="flex-1 border-blue-200"
                  />
                  <Button
                    type="submit"
                    disabled={chatLoading || !chatInput.trim()}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </Card>
          </div>
        ) : (
          <Card className="p-8 border-blue-200 flex items-center justify-center h-96">
            <div className="text-center">
              <AlertCircle className="w-12 h-12 text-blue-300 mx-auto mb-4" />
              <p className="text-blue-700 font-medium">
                Nhập một câu để bắt đầu phân tích
              </p>
              <p className="text-blue-600 text-sm mt-2">
                Hệ thống sẽ kiểm tra ngữ pháp và cung cấp gợi ý cải thiện
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
