"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import type { SavedWord } from "@/lib/storage"

interface QuizInterfaceProps {
  savedWords: SavedWord[]
  onComplete: (results: any) => void
}

const generateWrongOptions = (correctMeaning: string, allMeanings: string[]): string[] => {
  const wrongOptions = allMeanings.filter((m) => m !== correctMeaning)
  const shuffled = wrongOptions.sort(() => Math.random() - 0.5)
  return shuffled.slice(0, 3)
}

export default function QuizInterface({ savedWords, onComplete }: QuizInterfaceProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState<{ word: string; selected: string; correct: string }[]>([])
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [shuffledOptions, setShuffledOptions] = useState<string[]>([])

  useEffect(() => {
    const currentWord = savedWords[currentQuestion]
    const allMeanings = savedWords.map((w) => w.meaning)
    const wrongOptions = generateWrongOptions(currentWord.meaning, allMeanings)
    const options = [currentWord.meaning, ...wrongOptions]
    const shuffled = options.sort(() => Math.random() - 0.5)
    setShuffledOptions(shuffled)
    setSelectedAnswer(null)
    setShowFeedback(false)
  }, [currentQuestion, savedWords])

  const handleAnswer = (answer: string) => {
    setSelectedAnswer(answer)
    const currentWord = savedWords[currentQuestion]
    const correct = currentWord.meaning === answer
    setIsCorrect(correct)
    setShowFeedback(true)

    if (correct) {
      setScore(score + 1)
    }

    setAnswers([
      ...answers,
      {
        word: currentWord.word,
        selected: answer,
        correct: currentWord.meaning,
      },
    ])
  }

  const handleNext = () => {
    if (currentQuestion < savedWords.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      onComplete({
        score,
        total: savedWords.length,
        percentage: Math.round((score / savedWords.length) * 100),
        answers,
      })
    }
  }

  const currentWord = savedWords[currentQuestion]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-blue-600">
            Câu hỏi {currentQuestion + 1} / {savedWords.length}
          </p>
          <Progress value={((currentQuestion + 1) / savedWords.length) * 100} className="mt-2" />
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-blue-900">{score}</p>
          <p className="text-sm text-blue-600">điểm</p>
        </div>
      </div>

      <Card className="p-8 border-blue-200">
        <div className="mb-8">
          <p className="text-sm text-blue-600 mb-2">Từ tiếng Anh:</p>
          <p className="text-4xl font-bold text-blue-900">{currentWord.word}</p>
        </div>

        <div className="mb-8">
          <p className="text-sm text-blue-600 mb-4">Chọn nghĩa tiếng Việt đúng:</p>
          <div className="space-y-3">
            {shuffledOptions.map((option) => (
              <button
                key={option}
                onClick={() => !showFeedback && handleAnswer(option)}
                disabled={showFeedback}
                className={`w-full p-4 rounded-lg border-2 transition-all text-left font-medium ${
                  selectedAnswer === option
                    ? isCorrect
                      ? "border-green-500 bg-green-50 text-green-900"
                      : "border-red-500 bg-red-50 text-red-900"
                    : showFeedback && option === currentWord.meaning
                      ? "border-green-500 bg-green-50 text-green-900"
                      : "border-blue-200 hover:border-blue-400 text-blue-900"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {showFeedback && (
          <div
            className={`p-4 rounded-lg mb-6 ${isCorrect ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"}`}
          >
            <p className={`font-semibold ${isCorrect ? "text-green-900" : "text-red-900"}`}>
              {isCorrect ? "✓ Chính xác!" : "✗ Sai rồi!"}
            </p>
            {!isCorrect && (
              <p className="text-sm text-red-800 mt-2">
                Đáp án đúng: <span className="font-semibold">{currentWord.meaning}</span>
              </p>
            )}
          </div>
        )}

        {showFeedback && (
          <Button onClick={handleNext} className="w-full bg-blue-600 hover:bg-blue-700">
            {currentQuestion === savedWords.length - 1 ? "Xem kết quả" : "Câu tiếp theo"}
          </Button>
        )}
      </Card>
    </div>
  )
}
