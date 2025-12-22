"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Volume2,
  BookmarkPlus,
  Bookmark,
  Share2,
  Plus,
  Check,
  FolderOpen,
  Tag,
  Lightbulb,
  Sparkles,
  BookOpen,
} from "lucide-react";
import api from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface WordDetailProps {
  word: any;
  userId: string;
}

const SUGGESTED_TOPICS = [
  { name: "Động vật", icon: "🐾" },
  { name: "Thức ăn", icon: "🍔" },
  { name: "Du lịch", icon: "✈️" },
  { name: "Công việc", icon: "💼" },
  { name: "Gia đình", icon: "👨‍👩‍👧" },
  { name: "Thể thao", icon: "⚽" },
  { name: "Công nghệ", icon: "💻" },
  { name: "Sức khỏe", icon: "🏥" },
];

export default function WordDetail({ word, userId }: WordDetailProps) {
  const [explanation, setExplanation] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [showTopicDialog, setShowTopicDialog] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedTopicId, setSelectedTopicId] = useState<number | undefined>();
  const [newTopic, setNewTopic] = useState("");
  const [userTopics, setUserTopics] = useState<
    Array<{ id: number; name: string; wordCount: number }>
  >([]);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string>("");
  const [expandedExamples, setExpandedExamples] = useState<string[]>([]);
  const [relatedWords, setRelatedWords] = useState<{
    antonyms: string[];
    collocations: string[];
  }>({ antonyms: [], collocations: [] });
  const [loadingAiFeatures, setLoadingAiFeatures] = useState(false);
  const [savingWord, setSavingWord] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!word) {
      setExplanation(null);
      return;
    }

    setExplanation({
      word: word.word,
      pronunciation: word.ipa || word.pronunciation || "",
      vi_word: word.vi_word || "",
      meaning: word.meaning || "",
      examples: word.examples || (word.example ? [word.example] : []),
      synonyms: word.synonyms || [],
      partOfSpeech: word.pos || word.part_of_speech || "",
      cefrLevel: word.cefr_level || "",
    });

    setAiExplanation("");

    setExpandedExamples(word.extended_examples || []);

    setRelatedWords({
      antonyms: word.antonyms || [],
      collocations: word.collocations || [],
    });

    checkIfSaved();
    loadUserTopics();
  }, [word, userId]);

  const loadUserTopics = async () => {
    if (!userId) return;
    try {
      const [topics, savedWords] = await Promise.all([
        api.topics.list(),
        api.topics.listAllSavedWords(),
      ]);

      const topicsWithCounts = topics.map((topic) => ({
        id: topic.id,
        name: topic.name,
        wordCount: savedWords.filter((w) => w.topic_id === topic.id).length,
      }));

      setUserTopics(topicsWithCounts);
    } catch (error) {
      console.error("Failed to load topics:", error);
    }
  };

  const checkIfSaved = async () => {
    if (!userId || !word) return;

    try {
      const savedWords = await api.topics.listAllSavedWords();
      const exists = savedWords.some(
        (sw) => sw.word.toLowerCase() === word.word.toLowerCase()
      );
      setIsSaved(exists);
    } catch (error) {
      console.error("Failed to check if word is saved:", error);
    }
  };

  const handlePronunciation = async () => {
    if (!explanation?.word) return;

    setAudioPlaying(true);

    try {
      // Try Google Dictionary API first (real pronunciation)
      const word = explanation.word.toLowerCase().trim();
      const audioUrl = `https://ssl.gstatic.com/dictionary/static/sounds/oxford/${word}--_us_1.mp3`;

      const audio = new Audio(audioUrl);

      // Test if audio file exists
      await new Promise((resolve, reject) => {
        audio.addEventListener("canplaythrough", resolve, { once: true });
        audio.addEventListener("error", reject, { once: true });
        audio.load();
      });

      // If successful, play the audio
      audio.onended = () => setAudioPlaying(false);
      await audio.play();
    } catch (error) {
      // Fallback to Web Speech API if Google audio not available
      console.log("Google audio not available, using Web Speech API fallback");

      const utterance = new SpeechSynthesisUtterance(explanation.word);
      utterance.lang = "en-US";
      utterance.rate = 0.8;
      utterance.onend = () => setAudioPlaying(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleToggleSave = async () => {
    if (!userId || !explanation) return;

    if (isSaved) {
      // Remove word - find and delete
      try {
        const savedWords = await api.topics.listAllSavedWords();
        const existing = savedWords.find(
          (sw) => sw.word.toLowerCase() === explanation.word.toLowerCase()
        );

        if (existing) {
          await api.topics.deleteSavedWord(existing.id);
          setIsSaved(false);
          toast({
            title: "Đã xóa",
            description: "Đã xóa từ khỏi danh sách đã lưu",
          });
          loadUserTopics();
        }
      } catch (error: any) {
        toast({
          title: "Lỗi",
          description: error.message || "Không thể xóa từ",
          variant: "destructive",
        });
      }
    } else {
      setShowTopicDialog(true);
    }
  };

  const handleSaveWithTopic = async () => {
    if (!userId || !explanation || savingWord) return;

    setSavingWord(true);

    try {
      let topicId: number | undefined;

      // Create new topic if needed
      if (newTopic.trim()) {
        const createdTopic = await api.topics.create(newTopic.trim());
        topicId = createdTopic.id;
      } else if (selectedTopicId) {
        topicId = selectedTopicId;
      }

      // Save word with topic
      await api.topics.saveWord(explanation.word.toLowerCase(), topicId);

      setIsSaved(true);
      setSaveSuccess(true);

      toast({
        title: "Thành công",
        description: `Đã lưu từ "${explanation.word}" ${
          topicId ? "vào chủ đề" : ""
        }`,
      });

      setTimeout(() => {
        setShowTopicDialog(false);
        setNewTopic("");
        setSelectedTopic("");
        setSelectedTopicId(undefined);
        setSaveSuccess(false);
        loadUserTopics();
        checkIfSaved();
      }, 1000);
    } catch (error: any) {
      console.error("Failed to save word:", error);

      // Handle specific error cases
      let errorMessage = "Không thể lưu từ";

      if (error.message?.includes("not found in dictionary")) {
        errorMessage =
          "Từ này chưa có trong từ điển. Vui lòng tìm kiếm từ khác.";
      } else if (error.message?.includes("already exists")) {
        errorMessage = "Từ này đã được lưu rồi";
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast({
        title: "Lỗi",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setSavingWord(false);
    }
  };

  const handleShare = async () => {
    if (!explanation) return;

    const shareText = `${explanation.word} - ${
      explanation.meaning
    }\n\nExample: ${explanation.examples?.[0] || ""}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Word: ${explanation.word}`,
          text: shareText,
        });
      } catch (error: any) {
        if (error.name !== "AbortError") {
          try {
            await navigator.clipboard.writeText(shareText);
            alert("Đã sao chép vào clipboard!");
          } catch {
            alert("Không thể chia sẻ. Vui lòng thử lại.");
          }
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
        alert("Đã sao chép vào clipboard!");
      } catch {
        alert("Không thể sao chép. Vui lòng thử lại.");
      }
    }
  };

  if (loading) {
    return (
      <Card className="p-8 border-blue-200 flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-blue-700 font-medium">Đang tải giải thích...</p>
        </div>
      </Card>
    );
  }

  if (!explanation) return null;

  return (
    <>
      <div className="space-y-4">
        <Card className="p-6 border-blue-200">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-4xl font-bold text-blue-900">
                {explanation.word}
              </h2>
              <p className="text-blue-600 text-lg mt-2">
                {explanation.pronunciation}
              </p>
              <div className="flex items-center gap-3 mt-2">
                <p className="text-blue-700 text-sm italic">
                  {explanation.partOfSpeech}
                </p>
                {explanation.cefrLevel && (
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs font-bold border border-blue-300">
                    {explanation.cefrLevel}
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                className="border-blue-200 bg-transparent"
                onClick={handlePronunciation}
                disabled={audioPlaying}
              >
                <Volume2
                  className={`w-5 h-5 text-blue-600 ${
                    audioPlaying ? "animate-pulse" : ""
                  }`}
                />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className={`border-blue-200 ${
                  isSaved ? "bg-yellow-100" : "bg-transparent"
                }`}
                onClick={handleToggleSave}
              >
                {isSaved ? (
                  <Bookmark className="w-5 h-5 text-yellow-600 fill-yellow-600" />
                ) : (
                  <BookmarkPlus className="w-5 h-5 text-blue-600" />
                )}
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="border-blue-200 bg-transparent"
                onClick={handleShare}
              >
                <Share2 className="w-5 h-5 text-blue-600" />
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {explanation.vi_word && (
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">Nghĩa</h3>
                <p className="text-blue-700 text-lg font-medium">
                  {explanation.vi_word}
                </p>
              </div>
            )}

            {explanation.meaning && (
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">Giải thích</h3>
                <p className="text-blue-700 leading-relaxed">
                  {explanation.meaning}
                </p>
              </div>
            )}

            {explanation.examples && explanation.examples.length > 0 && (
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">Ví dụ</h3>
                <div className="space-y-2">
                  {explanation.examples.map((example: string, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 bg-blue-50 rounded-lg border border-blue-200"
                    >
                      <p className="text-blue-700">{example}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {expandedExamples.length > 0 && (
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">
                  Ví dụ mở rộng
                </h3>
                <div className="space-y-2">
                  {expandedExamples.map((example: string, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 bg-blue-50 rounded-lg border border-blue-200"
                    >
                      <p className="text-blue-700">{example}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {explanation.synonyms && explanation.synonyms.length > 0 && (
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">
                  Từ đồng nghĩa
                </h3>
                <div className="flex flex-wrap gap-2">
                  {explanation.synonyms.map((synonym: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                    >
                      {synonym}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {relatedWords.antonyms.length > 0 && (
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">
                  Từ trái nghĩa
                </h3>
                <div className="flex flex-wrap gap-2">
                  {relatedWords.antonyms.map((antonym: string, idx: number) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium border border-red-200"
                    >
                      {antonym}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {relatedWords.collocations.length > 0 && (
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">
                  Collocations
                </h3>
                <div className="flex flex-wrap gap-2">
                  {relatedWords.collocations.map(
                    (collocation: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium border border-green-200"
                      >
                        {collocation}
                      </span>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      <Dialog open={showTopicDialog} onOpenChange={setShowTopicDialog}>
        <DialogContent className="sm:max-w-[550px] border-none bg-white shadow-2xl p-0 gap-0">
          <DialogHeader className="px-6 pt-6 pb-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
            <DialogTitle className="flex items-center gap-3 text-2xl font-bold">
              <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                <FolderOpen className="w-6 h-6" />
              </div>
              Lưu từ vào chủ đề
            </DialogTitle>
            <DialogDescription className="text-blue-50 mt-2">
              Chọn hoặc tạo chủ đề để tổ chức từ vựng của bạn
            </DialogDescription>
          </DialogHeader>

          <div className="px-6 py-6 space-y-6">
            {userTopics.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-blue-100 rounded-md">
                    <Tag className="w-4 h-4 text-blue-600" />
                  </div>
                  <Label className="text-base font-semibold text-gray-900">
                    Chủ đề của bạn
                  </Label>
                  <span className="text-xs text-gray-500 ml-auto">
                    {userTopics.length} chủ đề
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 max-h-[280px] overflow-y-auto pr-2">
                  {userTopics.map((topic) => (
                    <button
                      key={topic.id}
                      onClick={() => {
                        setSelectedTopic(topic.name);
                        setSelectedTopicId(topic.id);
                        setNewTopic("");
                      }}
                      className={`
                        group relative p-4 rounded-xl border-2 transition-all text-left
                        ${
                          selectedTopic === topic.name
                            ? "border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 shadow-lg ring-2 ring-blue-300"
                            : "border-gray-200 bg-white hover:border-blue-300 hover:shadow-md"
                        }
                      `}
                    >
                      {selectedTopic === topic.name && (
                        <div className="absolute -top-2 -right-2 p-1 bg-blue-500 rounded-full shadow-md">
                          <Check className="w-3 h-3 text-white" />
                        </div>
                      )}
                      <div className="flex items-center gap-2 mb-2">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg ${
                            selectedTopic === topic.name
                              ? "bg-blue-500 text-white"
                              : "bg-gray-100 text-gray-600 group-hover:bg-blue-100"
                          }`}
                        >
                          📚
                        </div>
                        <span
                          className={`font-semibold text-sm line-clamp-1 ${
                            selectedTopic === topic.name
                              ? "text-blue-900"
                              : "text-gray-900"
                          }`}
                        >
                          {topic.name}
                        </span>
                      </div>
                      <div
                        className={`flex items-center gap-1 text-xs ${
                          selectedTopic === topic.name
                            ? "text-blue-700"
                            : "text-gray-500"
                        }`}
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>{topic.wordCount} từ</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-green-100 rounded-md">
                  <Plus className="w-4 h-4 text-green-600" />
                </div>
                <Label
                  htmlFor="newTopic"
                  className="text-base font-semibold text-gray-900"
                >
                  Hoặc tạo chủ đề mới
                </Label>
              </div>
              <div className="relative">
                <Input
                  id="newTopic"
                  placeholder="VD: Động vật, Thức ăn, Du lịch..."
                  value={newTopic}
                  onChange={(e) => {
                    setNewTopic(e.target.value);
                    setSelectedTopic("");
                    setSelectedTopicId(undefined);
                  }}
                  className="h-12 pl-4 pr-12 border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl bg-white text-gray-900 placeholder:text-gray-400 transition-all"
                />
                {newTopic && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 bg-green-100 rounded-full">
                    <Check className="w-4 h-4 text-green-600" />
                  </div>
                )}
              </div>
              {newTopic && (
                <div className="flex items-start gap-2 bg-gradient-to-r from-green-50 to-blue-50 p-3 rounded-lg border border-green-200">
                  <Sparkles className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-700">
                    Chủ đề{" "}
                    <span className="font-semibold text-green-700">
                      "{newTopic}"
                    </span>{" "}
                    sẽ được tạo mới
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg">
            <Button
              variant="outline"
              onClick={() => {
                setShowTopicDialog(false);
                setNewTopic("");
                setSelectedTopic("");
                setSelectedTopicId(undefined);
              }}
              disabled={savingWord}
              className="flex-1 h-11 border-2 border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-400 font-medium rounded-lg transition-all"
            >
              Hủy
            </Button>
            <Button
              onClick={handleSaveWithTopic}
              disabled={(!selectedTopic && !newTopic.trim()) || savingWord}
              className="flex-1 h-11 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold shadow-lg hover:shadow-xl rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {savingWord ? (
                <>
                  <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Đang lưu...
                </>
              ) : saveSuccess ? (
                <>
                  <Check className="w-5 h-5 mr-2" />
                  Đã lưu!
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-5 h-5 mr-2" />
                  Lưu từ
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
