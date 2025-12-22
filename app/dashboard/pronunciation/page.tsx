"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/dashboard-layout";
import { getCurrentUser } from "@/lib/storage";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mic, Square, Volume2, Play, Award } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import api, {
  type PronunciationTopic,
  type PronunciationWord,
  type PronunciationHistoryItem,
} from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

type Topic = {
  id: number;
  name: string;
  wordCount: number;
};

type Word = {
  word: string;
  phonetic: string;
  meaning: string;
};

type PracticeHistory = {
  id: number;
  word: string;
  topic: string | null;
  score: number;
  date: string;
  audioUrl?: string;
  transcript: string;
  feedback: string;
};

export default function PronunciationPage() {
  const [user, setUser] = useState<any>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [transcript, setTranscript] = useState("");
  const router = useRouter();
  const { toast } = useToast();

  const [topics, setTopics] = useState<Topic[]>([]);
  const [words, setWords] = useState<Word[]>([]);
  const [history, setHistory] = useState<PracticeHistory[]>([]);

  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [loading, setLoading] = useState(true);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    const userData = getCurrentUser();
    if (!userData) {
      router.push("/");
      return;
    }
    setUser(userData);
    loadTopics();
    loadHistory();
  }, [router]);

  useEffect(() => {
    if (selectedTopic) {
      loadWords(selectedTopic);
    }
  }, [selectedTopic]);

  const loadTopics = async () => {
    try {
      setLoading(true);
      const data = await api.pronunciation.getTopics();
      setTopics(data);
      if (data.length > 0) {
        setSelectedTopic(data[0].id);
      }
    } catch (error) {
      console.error("Failed to load topics:", error);
      toast({
        title: "Lỗi",
        description: "Không thể tải danh sách chủ đề",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadWords = async (topicId: number) => {
    try {
      const data = await api.pronunciation.getWordsFromTopic(topicId);
      setWords(data.words);
    } catch (error) {
      console.error("Failed to load words:", error);
      toast({
        title: "Lỗi",
        description: "Không thể tải danh sách từ",
        variant: "destructive",
      });
    }
  };

  const loadHistory = async () => {
    try {
      const data = await api.pronunciation.getHistory();
      setHistory(
        data.map((item) => ({
          ...item,
          date: new Date(item.created_at).toLocaleDateString("vi-VN"),
          audioUrl: api.pronunciation.getAudioUrl(item.audio_file),
        }))
      );
    } catch (error) {
      console.error("Failed to load history:", error);
    }
  };

  const startRecording = async () => {
    if (!selectedWord) {
      toast({
        title: "Chưa chọn từ",
        description: "Vui lòng chọn một từ để luyện tập",
        variant: "destructive",
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // Get actual MIME type from MediaRecorder
        const mimeType = mediaRecorderRef.current?.mimeType || "audio/webm";
        const audioBlob = new Blob(audioChunksRef.current, {
          type: mimeType,
        });

        console.log("🎤 Audio Recording Details:", {
          mimeType: mimeType,
          blobSize: audioBlob.size,
          blobType: audioBlob.type,
          chunks: audioChunksRef.current.length,
        });

        setIsEvaluating(true);
        try {
          console.log("Sending pronunciation evaluation:", {
            word: selectedWord.word,
            topicId: selectedTopic,
            audioBlobSize: audioBlob.size,
            audioBlobType: audioBlob.type,
          });

          const result = await api.pronunciation.evaluate(
            selectedWord.word,
            audioBlob,
            selectedTopic || undefined
          );

          console.log("Evaluation result:", result);

          setScore(result.score);
          setFeedback(result.feedback);
          setTranscript(result.transcript);

          toast({
            title: "Đã chấm điểm",
            description: `Điểm của bạn: ${result.score}/100`,
          });

          // Reload history
          loadHistory();
        } catch (error: any) {
          console.error("Pronunciation evaluation error:", error);

          let errorMsg = "Không thể chấm điểm phát âm";
          if (error.message) {
            if (
              error.message.includes("Failed to fetch") ||
              error.message.includes("NetworkError")
            ) {
              errorMsg =
                "Không thể kết nối với server. Kiểm tra backend đang chạy tại http://localhost:8000";
            } else if (
              error.message.includes("401") ||
              error.message.includes("Unauthorized")
            ) {
              errorMsg = "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại";
            } else if (error.message.includes("Could not transcribe audio")) {
              errorMsg =
                "Không thể nhận dạng giọng nói. Hãy thử:\n• Nói rõ hơn và chậm hơn\n• Ghi âm ít nhất 1 giây\n• Kiểm tra microphone\n• Giảm tiếng ồn xung quanh";
            } else {
              errorMsg = error.message;
            }
          }

          toast({
            title: "Lỗi chấm điểm",
            description: errorMsg,
            variant: "destructive",
          });
        } finally {
          setIsEvaluating(false);
        }

        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      toast({
        title: "Lỗi",
        description:
          "Không thể truy cập microphone. Vui lòng cho phép quyền truy cập.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const playStandardAudio = (word: string) => {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-US";
    speechSynthesis.speak(utterance);
  };

  const selectWordForPractice = (word: Word) => {
    setSelectedWord(word);
    setScore(null);
    setFeedback("");
    setTranscript("");
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 75) return "text-blue-600";
    return "text-yellow-600";
  };

  if (!user) return null;

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Luyện phát âm</h1>
          <p className="text-muted-foreground mt-2">
            Chọn chủ đề và từ để luyện tập
          </p>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Column 1: Topics Sidebar */}
          <Card className="col-span-12 lg:col-span-3 p-4">
            <h3 className="font-semibold mb-4">Chủ đề đã lưu</h3>
            <ScrollArea className="h-[500px]">
              {loading ? (
                <div className="text-center text-muted-foreground py-8">
                  Đang tải...
                </div>
              ) : topics.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  Chưa có chủ đề nào. Hãy tạo chủ đề và lưu từ vào!
                </div>
              ) : (
                <div className="space-y-2">
                  {topics.map((topic) => (
                    <button
                      key={topic.id}
                      onClick={() => setSelectedTopic(topic.id)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        selectedTopic === topic.id
                          ? "bg-blue-500 text-white"
                          : "bg-gray-50 hover:bg-gray-100"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">📚</span>
                        <div className="flex-1">
                          <div className="font-medium">{topic.name}</div>
                          <div
                            className={`text-xs ${
                              selectedTopic === topic.id
                                ? "text-blue-100"
                                : "text-muted-foreground"
                            }`}
                          >
                            {topic.word_count} từ
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </Card>

          {/* Column 2: Words List */}
          <Card className="col-span-12 lg:col-span-4 p-4">
            <h3 className="font-semibold mb-4">Danh sách từ</h3>
            <ScrollArea className="h-[500px]">
              {words.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  Không có từ nào trong chủ đề này
                </div>
              ) : (
                <div className="space-y-3">
                  {words.map((word, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg border-2 transition-all cursor-pointer ${
                        selectedWord?.word === word.word
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 bg-white hover:border-blue-300"
                      }`}
                      onClick={() => selectWordForPractice(word)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <div className="font-semibold text-lg">
                            {word.word}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {word.ipa}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            playStandardAudio(word.word);
                          }}
                          className="hover:bg-blue-100"
                        >
                          <Volume2 className="w-4 h-4 text-blue-600" />
                        </Button>
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        {word.meaning}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </Card>

          {/* Column 3: Recording & Evaluation Area */}
          <Card className="col-span-12 lg:col-span-5 p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Award className="w-5 h-5" />
              Ghi âm & Đánh giá
            </h3>

            {selectedWord ? (
              <div className="space-y-6">
                {/* Current word display */}
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-4 rounded-xl border-2 border-blue-200">
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Từ đang luyện:
                  </p>
                  <p className="text-2xl font-bold text-blue-900">
                    {selectedWord.word}
                  </p>
                  <p className="text-lg text-muted-foreground">
                    {selectedWord.ipa}
                  </p>
                  <p className="text-sm text-gray-600">
                    {selectedWord.meaning}
                  </p>
                </div>

                {/* Recording button */}
                <div className="flex flex-col items-center gap-4 py-6">
                  <div
                    className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg transition-all ${
                      isRecording
                        ? "bg-red-500 animate-pulse"
                        : isEvaluating
                        ? "bg-yellow-500"
                        : "bg-gradient-to-br from-blue-500 to-purple-500"
                    }`}
                  >
                    {isRecording ? (
                      <Square className="w-10 h-10 text-white fill-white" />
                    ) : (
                      <Mic className="w-10 h-10 text-white" />
                    )}
                  </div>

                  {isEvaluating ? (
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                      <p className="text-sm text-muted-foreground">
                        Đang chấm điểm...
                      </p>
                    </div>
                  ) : isRecording ? (
                    <div className="text-center space-y-3">
                      <Button
                        onClick={stopRecording}
                        size="lg"
                        className="bg-red-500 hover:bg-red-600 text-white"
                      >
                        <Square className="w-5 h-5 mr-2" />
                        Dừng ghi âm
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        💡 Ghi âm ít nhất 1 giây và nói rõ ràng
                      </p>
                    </div>
                  ) : (
                    <div className="text-center space-y-3">
                      <Button
                        onClick={startRecording}
                        size="lg"
                        className="bg-blue-500 hover:bg-blue-600 text-white"
                      >
                        <Mic className="w-5 h-5 mr-2" />
                        Bắt đầu ghi âm
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        🎤 Nhấn để bắt đầu, nói từ rõ ràng
                      </p>
                    </div>
                  )}
                </div>

                {/* Score display */}
                {score !== null && (
                  <div className="space-y-4">
                    <div className="text-center p-6 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <Award className="w-6 h-6 text-green-600" />
                        <span className="text-sm font-medium text-muted-foreground">
                          Điểm:
                        </span>
                      </div>
                      <div
                        className={`text-5xl font-bold ${getScoreColor(score)}`}
                      >
                        {score}/100
                      </div>
                      {transcript && (
                        <div className="mt-2 text-sm text-gray-600">
                          Bạn nói:{" "}
                          <span className="font-semibold">{transcript}</span>
                        </div>
                      )}
                      <div className="mt-3 p-3 bg-white rounded-lg">
                        <p className="text-sm text-muted-foreground mb-1">
                          Nhận xét:
                        </p>
                        <p className="text-sm font-medium whitespace-pre-line">
                          {feedback}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1 bg-transparent"
                        onClick={() => playStandardAudio(selectedWord.word)}
                      >
                        <Volume2 className="w-4 h-4 mr-2" />
                        Nghe lại
                      </Button>
                      <Button
                        className="flex-1 bg-blue-500 hover:bg-blue-600"
                        onClick={() => {
                          setScore(null);
                          setFeedback("");
                        }}
                      >
                        Thử lại
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-20 text-muted-foreground">
                <Mic className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p>Chọn một từ để bắt đầu luyện tập</p>
              </div>
            )}
          </Card>
        </div>

        <Card className="p-6">
          <h3 className="font-semibold mb-4">Lịch sử luyện tập</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                    Từ
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                    Chủ đề
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                    Điểm
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                    Ngày
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                    Nghe lại
                  </th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium">{item.word}</td>
                    <td className="py-3 px-4">{item.topic}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-semibold ${getScoreColor(item.score)}`}
                      >
                        {item.score}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {item.date}
                    </td>
                    <td className="py-3 px-4">
                      {item.audioUrl && (
                        <audio controls className="h-8">
                          <source src={item.audioUrl} type="audio/wav" />
                        </audio>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
