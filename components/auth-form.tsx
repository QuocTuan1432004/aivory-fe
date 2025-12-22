"use client";
import type React from "react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

interface AuthFormProps {
  onSuccess: (user: any) => void;
  onBack: () => void;
}

export default function AuthForm({ onSuccess, onBack }: AuthFormProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!email || !password) {
        setError("Vui lòng điền đầy đủ thông tin");
        return;
      }

      if (!isLogin && !name) {
        setError("Vui lòng nhập tên");
        return;
      }

      if (isLogin) {
        // Call login API
        const response = await api.auth.login({ email, password });
        console.log("Login response:", response); // Debug log
        console.log("Response keys:", Object.keys(response)); // Debug log

        // Check if response has user object
        if (response.user) {
          console.log("User from response:", response.user);
          onSuccess(response.user);
        } else if (response.access_token) {
          // Decode JWT token to get user info
          try {
            const tokenParts = response.access_token.split(".");
            if (tokenParts.length === 3) {
              const payload = JSON.parse(atob(tokenParts[1]));
              console.log("Token payload:", payload);

              // Create user object from token payload
              const user = {
                id: payload.sub || payload.user_id || payload.id,
                name: payload.name || payload.username || email.split("@")[0],
                email: payload.email || email,
                role: payload.role || "user",
                level: payload.level || ("B1" as const),
                created_at: new Date().toISOString(),
              };
              console.log("User from token:", user);
              onSuccess(user);
            }
          } catch (error) {
            console.error("Failed to decode token:", error);
            setError("Đăng nhập thành công nhưng không thể xác thực thông tin");
          }
        } else {
          console.error("No user or token in response");
          setError("Phản hồi từ server không hợp lệ");
        }
      } else {
        // Call register API
        const response = await api.auth.register({ name, email, password });
        console.log("Register response:", response); // Debug log
        onSuccess(response.user);
      }
    } catch (err: any) {
      setError(err.message || "Đã xảy ra lỗi, vui lòng thử lại");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center p-5">
      <div className="w-full max-w-[900px] bg-white rounded-[20px] shadow-[0_20px_60px_rgba(0,0,0,0.3)] overflow-hidden grid md:grid-cols-2 grid-cols-1 animate-in fade-in duration-500">
        {/* Left side - Branding */}
        <div className="bg-gradient-to-br from-[#003d82] to-[#001f4d] p-10 md:p-[60px_40px] flex flex-col justify-center items-center text-white">
          <div className="mb-8 text-center">
            <img
              src="/aivory-logo.png"
              alt="Aivory AI English"
              className="max-w-[280px] w-full h-auto brightness-0 invert"
            />
          </div>
          <div className="text-center mt-8">
            <h2 className="text-[28px] mb-4 font-semibold">
              Chào mừng trở lại!
            </h2>
            <p className="text-base leading-relaxed text-[#d1e0f0]">
              Học tiếng Anh thông minh với công nghệ AI hiện đại. Cùng phát
              triển kỹ năng ngôn ngữ của bạn mỗi ngày!
            </p>
          </div>
        </div>

        {/* Right side - Form */}
        <div className="p-10 md:p-[60px_40px]">
          <form onSubmit={handleSubmit} className="space-y-6">
            <h2 className="text-[#333] text-[28px] font-semibold mb-8">
              {isLogin ? "Đăng Nhập" : "Đăng Ký"}
            </h2>

            {!isLogin && (
              <div>
                <label className="block mb-2 text-[#555] font-medium text-sm">
                  Tên của bạn
                </label>
                <Input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nhập tên của bạn"
                  className="w-full p-[14px_16px] border-2 border-[#e0e0e0] rounded-[10px] text-[15px] focus:border-[#667eea] focus:ring-[3px] focus:ring-[rgba(102,126,234,0.1)]"
                />
              </div>
            )}

            <div>
              <label className="block mb-2 text-[#555] font-medium text-sm">
                Email
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Nhập email của bạn"
                className="w-full p-[14px_16px] border-2 border-[#e0e0e0] rounded-[10px] text-[15px] focus:border-[#667eea] focus:ring-[3px] focus:ring-[rgba(102,126,234,0.1)]"
              />
            </div>

            <div>
              <label className="block mb-2 text-[#555] font-medium text-sm">
                Mật khẩu
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                className="w-full p-[14px_16px] border-2 border-[#e0e0e0] rounded-[10px] text-[15px] focus:border-[#667eea] focus:ring-[3px] focus:ring-[rgba(102,126,234,0.1)]"
              />
            </div>

            {isLogin && (
              <div className="flex justify-start items-center">
                <label className="flex items-center gap-2 text-sm text-[#666] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-[18px] h-[18px] cursor-pointer"
                  />
                  <span>Ghi nhớ đăng nhập</span>
                </label>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-100 border border-red-300 rounded text-red-700 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full p-[14px] bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white border-none rounded-[10px] text-base font-semibold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_20px_rgba(102,126,234,0.3)] active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Đang xử lý..." : isLogin ? "Đăng Nhập" : "Đăng Ký"}
            </button>

            <div className="text-center text-sm text-[#666]">
              {isLogin ? "Chưa có tài khoản?" : "Đã có tài khoản?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError("");
                }}
                className="text-[#667eea] font-semibold hover:underline"
              >
                {isLogin ? "Đăng ký ngay" : "Đăng nhập"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
