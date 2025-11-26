"use client"

import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, MessageCircle, Mic, GraduationCap } from "lucide-react"

export default function QuickActions() {
  const router = useRouter()

  const actions = [
    {
      icon: BookOpen,
      label: "Tra cứu từ",
      description: "Tìm hiểu từ mới",
      href: "/dashboard/dictionary",
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: MessageCircle,
      label: "Chat với AI",
      description: "Luyện hội thoại",
      href: "/dashboard/chat",
      color: "bg-green-100 text-green-600",
    },
    {
      icon: Mic,
      label: "Luyện nói",
      description: "Thực hành phát âm",
      href: "/dashboard/speaking",
      color: "bg-purple-100 text-purple-600",
    },
    {
      icon: GraduationCap,
      label: "Quiz",
      description: "Kiểm tra kiến thức",
      href: "/dashboard/quiz",
      color: "bg-yellow-100 text-yellow-600",
    },
  ]

  return (
    <Card className="p-6 border-blue-200 h-fit">
      <h3 className="text-lg font-semibold text-blue-900 mb-4">Hành động nhanh</h3>
      <div className="space-y-3">
        {actions.map((action, idx) => (
          <Button
            key={idx}
            onClick={() => router.push(action.href)}
            variant="ghost"
            className="w-full justify-start h-auto p-3 hover:bg-blue-50"
          >
            <div className={`p-2 rounded-lg mr-3 ${action.color}`}>
              <action.icon className="w-5 h-5" />
            </div>
            <div className="text-left">
              <p className="font-medium text-blue-900">{action.label}</p>
              <p className="text-xs text-blue-600">{action.description}</p>
            </div>
          </Button>
        ))}
      </div>
    </Card>
  )
}
