"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BookOpen, MessageCircle, Mic, TrendingUp, Users, GraduationCap } from "lucide-react"

export default function LandingPage({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="border-b border-blue-200 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <img src="/aivory-logo.png" alt="Aivory AI English" className="h-20 w-auto object-contain" />
          </div>
          <Button onClick={onGetStarted} size="lg" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold">
            Bắt đầu ngay
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-blue-900 mb-6 text-balance">Học ngoại ngữ cùng AI Agent thông minh</h2>
          <p className="text-xl text-blue-700 mb-8 text-balance">
            Hệ thống hỗ trợ học tập cá nhân hóa với AI, giúp bạn nắm vững ngữ pháp, từ vựng và kỹ năng giao tiếp
          </p>
          <Button onClick={onGetStarted} size="lg" className="bg-blue-600 hover:bg-blue-700 text-lg px-8">
            Đăng ký miễn phí
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          <Card className="p-6 border-blue-200 hover:shadow-lg transition-shadow">
            <BookOpen className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold text-blue-900 mb-2">Tra cứu từ điển</h3>
            <p className="text-blue-700">AI giải thích chi tiết nghĩa, ví dụ, cách dùng và phát âm cho mỗi từ</p>
          </Card>

          <Card className="p-6 border-blue-200 hover:shadow-lg transition-shadow">
            <MessageCircle className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold text-blue-900 mb-2">Chat với AI</h3>
            <p className="text-blue-700">Luyện hội thoại tự nhiên với AI Agent hiểu ngữ cảnh và phản hồi thông minh</p>
          </Card>

          <Card className="p-6 border-blue-200 hover:shadow-lg transition-shadow">
            <Mic className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold text-blue-900 mb-2">Luyện phát âm</h3>
            <p className="text-blue-700">Thực hành phát âm với AI, nhận phản hồi chi tiết và điểm số đánh giá</p>
          </Card>

          <Card className="p-6 border-blue-200 hover:shadow-lg transition-shadow">
            <TrendingUp className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold text-blue-900 mb-2">Theo dõi tiến độ</h3>
            <p className="text-blue-700">Biểu đồ thống kê chi tiết về từ vựng, điểm luyện tập và cấp độ hiện tại</p>
          </Card>

          <Card className="p-6 border-blue-200 hover:shadow-lg transition-shadow">
            <GraduationCap className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold text-blue-900 mb-2">Quiz thông minh</h3>
            <p className="text-blue-700">Bài kiểm tra tự động từ các từ đã học, giúp củng cố kiến thức hiệu quả</p>
          </Card>

          <Card className="p-6 border-blue-200 hover:shadow-lg transition-shadow">
            <Users className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold text-blue-900 mb-2">Cộng đồng học tập</h3>
            <p className="text-blue-700">Chia sẻ tiến độ, ghi chú và học hỏi từ những người học khác</p>
          </Card>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-8 text-center py-12 border-t border-blue-200">
          <div>
            <div className="text-4xl font-bold text-blue-600 mb-2">50K+</div>
            <p className="text-blue-700">Người học đang sử dụng</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-blue-600 mb-2">1M+</div>
            <p className="text-blue-700">Lượt chat với AI</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-blue-600 mb-2">95%</div>
            <p className="text-blue-700">Tỷ lệ hài lòng</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-blue-900 text-white py-8 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>© 2025 Aivory - Học ngoại ngữ cùng AI Agent thông minh</p>
        </div>
      </footer>
    </div>
  )
}
