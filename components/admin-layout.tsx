"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { BarChart3, Users, BookOpen, FileText, TrendingUp, LogOut, Menu, X, Shield } from "lucide-react"

interface AdminLayoutProps {
  user: any
  children: React.ReactNode
}

export default function AdminLayout({ user, children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const router = useRouter()
  const pathname = typeof window !== "undefined" ? window.location.pathname : ""

  const handleLogout = () => {
    localStorage.removeItem("language_learning_current_user")
    router.push("/")
  }

  const navItems = [
    { icon: BarChart3, label: "Tổng quan", href: "/admin" },
    { icon: Users, label: "Quản lý người dùng", href: "/admin/users" },
    { icon: BookOpen, label: "Quản lý từ vựng", href: "/admin/words" },
    { icon: FileText, label: "Quản lý tài liệu", href: "/admin/documents" },
    { icon: TrendingUp, label: "Thống kê", href: "/admin/statistics" },
  ]

  return (
    <div className="flex h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-purple-100">
      {/* Sidebar */}
      <div
        className={`${sidebarOpen ? "w-72" : "w-20"} bg-gradient-to-br from-[#003d82] via-[#002a5c] to-[#001f4d] text-white transition-all duration-300 flex flex-col shadow-2xl relative`}
      >
        {/* Decorative gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-blue-500/10 pointer-events-none" />

        <div className="relative py-2 px-6 border-b border-white/10">
          <div className="flex items-center justify-center">
            <img
              src="/aivory-logo.png"
              alt="Aivory"
              className="w-48 h-auto object-contain brightness-0 invert drop-shadow-2xl"
            />
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="absolute top-2 left-6 p-2 hover:bg-white/10 rounded-xl transition-all hover:scale-110"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          {sidebarOpen && (
            <div className="flex items-center justify-center mt-1">
              <div className="px-3 py-1.5 bg-gradient-to-r from-purple-500 via-purple-600 to-blue-500 rounded-full text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-500/30 border border-white/20">
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Panel</span>
              </div>
            </div>
          )}
        </div>

        <nav className="relative flex-1 px-4 py-3 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-200 text-left group ${
                pathname === item.href
                  ? "bg-white text-[#003d82] shadow-xl shadow-white/20 scale-[1.02]"
                  : "hover:bg-white/10 hover:translate-x-1 hover:shadow-lg"
              }`}
            >
              <item.icon
                className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110 ${
                  pathname === item.href ? "text-[#003d82]" : ""
                }`}
              />
              {sidebarOpen && <span className="font-medium text-[15px]">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="relative p-4 border-t border-white/10">
          <Button
            onClick={handleLogout}
            variant="ghost"
            className="w-full justify-start text-white hover:bg-white/10 rounded-2xl py-6 transition-all hover:scale-[1.02]"
          >
            <LogOut className="w-5 h-5 mr-3" />
            {sidebarOpen && <span className="font-medium">Đăng xuất</span>}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">{children}</div>
      </div>
    </div>
  )
}
