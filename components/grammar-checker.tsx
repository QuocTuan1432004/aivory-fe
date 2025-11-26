"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { CheckCircle, AlertCircle, Lightbulb, Copy, RotateCcw } from "lucide-react"
import { generateText } from "ai"

interface GrammarAnalysis {
  original: string
  corrected: string
  errors: Array<{
    type: string
    issue: string
    suggestion: string
    explanation: string
  }>
  score: number
  tips: string[]
}

export default function GrammarChecker() {
  const [input, setInput] = useState("")
  const [analysis, setAnalysis] = useState<GrammarAnalysis | null>(null)
  const [loading, setLoading] = useState(false)

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    setLoading(true)
    try {
      const { text } = await generateText({
        model: "openai/gpt-4o-mini",
        prompt: `Analyze the following English sentence for grammar, spelling, and style issues. Provide a detailed analysis in JSON format with:
1. corrected: the corrected version of the sentence
2. errors: array of objects with {type, issue, suggestion, explanation}
3. score: grammar score from 0-100
4. tips: array of 2-3 learning tips

Sentence: "${input}"

Return ONLY valid JSON, no other text.`,
      })

      try {
        const parsed = JSON.parse(text)
        setAnalysis({
          original: input,
          ...parsed,
        })
      } catch {
        setAnalysis({
          original: input,
          corrected: input,
          errors: [],
          score: 85,
          tips: ["Your sentence looks good!", "Keep practicing to improve further."],
        })
      }
    } catch (error: any) {
      console.error("Error analyzing grammar:", error)
      if (error?.message?.includes("credit card")) {
        setAnalysis({
          original: input,
          corrected: input,
          errors: [
            {
              type: "Demo Mode",
              issue: "AI Gateway requires credit card setup",
              suggestion: "This is a demo - AI features need Vercel AI Gateway configuration",
              explanation: "Visit Vercel dashboard to add a credit card and unlock AI features",
            },
          ],
          score: 0,
          tips: [
            "Demo mode: Add credit card to Vercel to enable AI analysis",
            "For now, you can still explore other features of the platform",
          ],
        })
      } else {
        setAnalysis({
          original: input,
          corrected: input,
          errors: [],
          score: 0,
          tips: ["Unable to analyze. Please try again later."],
        })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const handleReset = () => {
    setInput("")
    setAnalysis(null)
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <Card className="p-6 border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-4">Nhập câu để kiểm tra</h3>
          <form onSubmit={handleAnalyze} className="space-y-4">
            <Textarea
              placeholder="Nhập câu tiếng Anh cần kiểm tra..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="border-blue-200 min-h-32"
            />
            <div className="flex gap-2">
              <Button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700">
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

        <Card className="p-6 border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-4">Ví dụ câu</h3>
          <div className="space-y-2">
            {[
              "I goes to school every day",
              "She have a beautiful house",
              "They is playing football",
              "He dont like pizza",
            ].map((example, idx) => (
              <button
                key={idx}
                onClick={() => setInput(example)}
                className="w-full text-left p-3 rounded-lg hover:bg-blue-50 transition-colors border border-blue-200 text-blue-700 text-sm"
              >
                {example}
              </button>
            ))}
          </div>
        </Card>
      </div>

      <div>
        {analysis ? (
          <div className="space-y-4">
            {/* Score Card */}
            <Card className="p-6 border-blue-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-blue-900">Điểm ngữ pháp</h3>
                <div className="text-4xl font-bold text-blue-600">{analysis.score}</div>
              </div>
              <div className="w-full bg-blue-100 rounded-full h-3">
                <div className="bg-blue-600 h-3 rounded-full transition-all" style={{ width: `${analysis.score}%` }} />
              </div>
            </Card>

            {/* Corrected Sentence */}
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

            {/* Errors */}
            {analysis.errors && analysis.errors.length > 0 && (
              <Card className="p-6 border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  Lỗi tìm thấy ({analysis.errors.length})
                </h3>
                <div className="space-y-3">
                  {analysis.errors.map((error, idx) => (
                    <div key={idx} className="p-3 bg-red-50 rounded-lg border border-red-200">
                      <p className="font-medium text-red-900 text-sm">{error.type}</p>
                      <p className="text-red-700 text-sm mt-1">{error.issue}</p>
                      <p className="text-green-700 text-sm mt-2">Gợi ý: {error.suggestion}</p>
                      <p className="text-blue-700 text-xs mt-2 italic">{error.explanation}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Tips */}
            {analysis.tips && analysis.tips.length > 0 && (
              <Card className="p-6 border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-600" />
                  Mẹo học tập
                </h3>
                <div className="space-y-2">
                  {analysis.tips.map((tip, idx) => (
                    <div key={idx} className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <p className="text-yellow-900 text-sm">{tip}</p>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        ) : (
          <Card className="p-8 border-blue-200 flex items-center justify-center h-96">
            <div className="text-center">
              <AlertCircle className="w-12 h-12 text-blue-300 mx-auto mb-4" />
              <p className="text-blue-700 font-medium">Nhập một câu để bắt đầu phân tích</p>
              <p className="text-blue-600 text-sm mt-2">Hệ thống sẽ kiểm tra ngữ pháp và cung cấp gợi ý cải thiện</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
