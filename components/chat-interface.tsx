"use client";

import type React from "react";
import { getCurrentUser, addActivity, addChatMessage } from "@/lib/storage";
import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Send,
  Loader,
  RotateCcw,
  Mic,
  MicOff,
  Volume2,
  BookOpen,
  MessageCircle,
  PenTool,
  Brain,
} from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  explanation?: string[];
  is_correct?: boolean | null;
  mode?: string;
}

interface ChatInterfaceProps {
  user: any;
}

type LearningMode = "conversation" | "grammar" | "writing" | "vocabulary";

export default function ChatInterface({ user }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Hello! I'm your English conversation partner. Let's practice English together! What would you like to talk about today?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [learningMode, setLearningMode] =
    useState<LearningMode>("conversation");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (typeof window !== "undefined" && "webkitSpeechRecognition" in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in your browser");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const speakText = (text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const getModePrompt = (mode: LearningMode) => {
    switch (mode) {
      case "grammar":
        return `You are a grammar tutor. Focus on:
1. Explaining grammar rules clearly
2. Correcting mistakes with detailed explanations
3. Providing examples of correct usage
4. Teaching grammar patterns`;
      case "writing":
        return `You are a writing coach. Focus on:
1. Helping improve writing style and structure
2. Suggesting better vocabulary and expressions
3. Teaching essay and paragraph organization
4. Providing writing tips and techniques`;
      case "vocabulary":
        return `You are a vocabulary teacher. Focus on:
1. Teaching new words with definitions and examples
2. Explaining word usage in different contexts
3. Teaching synonyms, antonyms, and collocations
4. Helping expand vocabulary range`;
      default:
        return `You are an English conversation partner. Focus on:
1. Having natural, engaging conversations
2. Gently correcting grammar mistakes
3. Asking follow-up questions
4. Keeping the conversation flowing naturally`;
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput("");
    setLoading(true);

    try {
      // Call backend API with current learning mode
      const { api } = await import("@/lib/api");
      const response = await api.chat.send({
        message: currentInput,
        mode: learningMode,
      });

      console.log("📩 Chat Response:", response);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.reply || response.response || "",
        timestamp: new Date(),
        explanation: response.explanation,
        is_correct: response.is_correct,
        mode: response.mode,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      const currentUser = getCurrentUser();
      if (currentUser) {
        addActivity(currentUser.id, "Chat practice", 15);
      }
    } catch (error: any) {
      console.error("Error sending message:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          error.message || "Sorry, I encountered an error. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    const currentUser = getCurrentUser();
    if (currentUser && messages.length > 1) {
      messages.forEach((msg) => {
        if (msg.role === "user") {
          const msgIndex = messages.indexOf(msg);
          const nextMsg = messages[msgIndex + 1];
          if (nextMsg && nextMsg.role === "assistant") {
            addChatMessage({
              user_id: Number.parseInt(currentUser.id.toString()),
              message: msg.content,
              ai_response: nextMsg.content,
            });
          }
        }
      });
    }

    const modeGreetings = {
      conversation:
        "Hello! I'm your English conversation partner. Let's practice English together! What would you like to talk about today?",
      grammar:
        "Hi! I'm your grammar tutor. I'll help you understand and master English grammar. What grammar topic would you like to learn about?",
      writing:
        "Hello! I'm your writing coach. I'll help you improve your writing skills. What would you like to write about today?",
      vocabulary:
        "Hi! I'm your vocabulary teacher. I'll help you learn new words and expand your vocabulary. What topic interests you?",
    };

    setMessages([
      {
        id: "1",
        role: "assistant",
        content: modeGreetings[learningMode],
        timestamp: new Date(),
      },
    ]);
    setInput("");
  };

  const learningModes = [
    {
      id: "conversation" as LearningMode,
      label: "Giao tiếp",
      icon: MessageCircle,
      color: "bg-blue-100 text-blue-600",
    },
    {
      id: "grammar" as LearningMode,
      label: "Ngữ pháp",
      icon: Brain,
      color: "bg-green-100 text-green-600",
    },
    {
      id: "writing" as LearningMode,
      label: "Viết luận",
      icon: PenTool,
      color: "bg-purple-100 text-purple-600",
    },
    {
      id: "vocabulary" as LearningMode,
      label: "Từ vựng",
      icon: BookOpen,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <div className="space-y-6">
      <Card className="p-4 border-blue-200">
        <h3 className="font-semibold text-blue-900 mb-3">Chế độ học</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {learningModes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => {
                setLearningMode(mode.id);
                handleReset();
              }}
              className={`p-3 rounded-lg border-2 transition-all ${
                learningMode === mode.id
                  ? "border-blue-600 bg-blue-50"
                  : "border-blue-200 hover:border-blue-300"
              }`}
            >
              <div className={`p-2 rounded-lg ${mode.color} inline-flex mb-2`}>
                <mode.icon className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-blue-900">{mode.label}</p>
            </button>
          ))}
        </div>
      </Card>

      <div className="grid lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <Card className="p-6 border-blue-200 h-96 flex flex-col">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                      <Brain className="w-5 h-5 text-white" />
                    </div>
                  )}
                  <div className="flex flex-col gap-2">
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        message.role === "user"
                          ? "bg-blue-600 text-white rounded-br-none"
                          : "bg-blue-100 text-blue-900 rounded-bl-none"
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                      <p
                        className={`text-xs mt-1 ${
                          message.role === "user"
                            ? "text-blue-200"
                            : "text-blue-600"
                        }`}
                      >
                        {message.timestamp.toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    {message.role === "assistant" && (
                      <>
                        {/* Correctness Badge */}
                        {message.is_correct !== undefined &&
                          message.is_correct !== null && (
                            <div
                              className={`self-start px-2 py-1 rounded-full text-xs font-medium ${
                                message.is_correct
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {message.is_correct ? "✓ Đúng" : "✗ Sai"}
                            </div>
                          )}
                        {/* Explanation */}
                        {message.explanation &&
                          message.explanation.length > 0 && (
                            <div className="self-start max-w-xs lg:max-w-md bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                              <p className="text-xs font-semibold text-yellow-900 mb-1">
                                💡 Giải thích:
                              </p>
                              {message.explanation.map((exp, idx) => (
                                <p
                                  key={idx}
                                  className="text-xs text-yellow-800 mt-1"
                                >
                                  {exp}
                                </p>
                              ))}
                            </div>
                          )}
                        <button
                          onClick={() => speakText(message.content)}
                          className="self-start p-1 hover:bg-blue-100 rounded transition-colors"
                          title="Nghe phát âm"
                        >
                          <Volume2 className="w-4 h-4 text-blue-600" />
                        </button>
                      </>
                    )}
                  </div>
                  {message.role === "user" && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center">
                      <span className="text-white text-sm font-bold">
                        {user?.name?.[0] || "U"}
                      </span>
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="flex justify-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-blue-100 text-blue-900 px-4 py-2 rounded-lg rounded-bl-none">
                    <Loader className="w-5 h-5 animate-spin" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-2">
              <Input
                type="text"
                placeholder={isListening ? "Đang nghe..." : "Nhập tin nhắn..."}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading || isListening}
                className="border-blue-200"
              />
              <Button
                type="button"
                onClick={toggleVoiceInput}
                disabled={loading}
                variant="outline"
                className={`border-blue-200 ${
                  isListening ? "bg-red-50 text-red-600" : "text-blue-600"
                }`}
              >
                {isListening ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4 border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-3">Thống kê</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-blue-700">Tin nhắn:</span>
                <span className="font-semibold text-blue-900">
                  {messages.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Thời gian:</span>
                <span className="font-semibold text-blue-900">
                  {Math.round((messages.length * 2) / 60)}m
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Điểm:</span>
                <span className="font-semibold text-blue-900">
                  +{messages.length * 10}
                </span>
              </div>
            </div>
          </Card>

          <Button
            onClick={handleReset}
            variant="outline"
            className="w-full border-blue-200 text-blue-600 hover:bg-blue-50 bg-transparent"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Bắt đầu lại
          </Button>
        </div>
      </div>
    </div>
  );
}
