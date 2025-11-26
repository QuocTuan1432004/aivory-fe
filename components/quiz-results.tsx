"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, XCircle } from "lucide-react"

interface QuizResultsProps {
  results: {
    score: number
    total: number
    percentage: number
    answers: Array<{
      word: string
      selected: string
      correct: string
    }>
  }
  onRetake: () => void
}

export default function QuizResults({ results, onRetake }: QuizResultsProps) {
  const getGrade = (percentage: number) => {
    if (percentage >= 90) return { grade: "A+", color: "text-green-600" }
    if (percentage >= 80) return { grade: "A", color: "text-green-600" }
    if (percentage >= 70) return { grade: "B", color: "text-blue-600" }
    if (percentage >= 60) return { grade: "C", color: "text-yellow-600" }
    return { grade: "D", color: "text-red-600" }
  }

  const gradeInfo = getGrade(results.percentage)

  return (
    <div className="space-y-6">
      <Card className="p-8 border-blue-200 text-center">
        <div className="mb-6">
          <p className={`text-6xl font-bold ${gradeInfo.color} mb-2`}>{gradeInfo.grade}</p>
          <p className="text-2xl font-semibold text-blue-900 mb-2">
            {results.score} / {results.total}
          </p>
          <p className="text-lg text-blue-600">{results.percentage}% chính xác</p>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-2xl font-bold text-green-600">{results.score}</p>
            <p className="text-sm text-green-700">Đúng</p>
          </div>
          <div className="bg-red-50 rounded-lg p-4">
            <p className="text-2xl font-bold text-red-600">{results.total - results.score}</p>
            <p className="text-sm text-red-700">Sai</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-2xl font-bold text-blue-600">{results.percentage}%</p>
            <p className="text-sm text-blue-700">Tỷ lệ</p>
          </div>
        </div>

        <Button onClick={onRetake} className="w-full bg-blue-600 hover:bg-blue-700 mb-4">
          Làm lại Quiz
        </Button>
        <Button
          onClick={() => (window.location.href = "/dashboard")}
          variant="outline"
          className="w-full border-blue-200 text-blue-600 hover:bg-blue-50"
        >
          Quay lại Dashboard
        </Button>
      </Card>

      <Card className="p-6 border-blue-200">
        <h3 className="font-semibold text-blue-900 mb-4">Chi tiết câu trả lời</h3>
        <div className="space-y-3">
          {results.answers.map((answer, index) => (
            <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-blue-50 border border-blue-100">
              {answer.selected === answer.correct ? (
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className="font-semibold text-blue-900">{answer.word}</p>
                <p className="text-sm text-blue-600">
                  Bạn chọn: <span className="font-medium">{answer.selected}</span>
                </p>
                {answer.selected !== answer.correct && (
                  <p className="text-sm text-green-600">
                    Đáp án đúng: <span className="font-medium">{answer.correct}</span>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
