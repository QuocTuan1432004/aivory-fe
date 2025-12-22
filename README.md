# 🎓 Aivory - Học ngoại ngữ với AI

> Hệ thống học ngoại ngữ thông minh sử dụng AI Agent để hỗ trợ học tập cá nhân hóa

![Next.js](https://img.shields.io/badge/Next.js-15.5-black)
![React](https://img.shields.io/badge/React-19.2-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind](https://img.shields.io/badge/Tailwind-4.1-cyan)

## ✨ Tính năng

### 🎯 Cho Học viên

- 💬 **Chat với AI** - Luyện hội thoại với AI Agent thông minh
- 📚 **Từ điển thông minh** - Tra cứu từ với giải thích chi tiết từ AI
- ✍️ **Kiểm tra ngữ pháp** - AI sửa lỗi và giải thích ngữ pháp
- 🗣️ **Luyện phát âm** - Thực hành và nhận feedback từ AI
- 📖 **Học theo chủ đề** - Tổ chức từ vựng theo chủ đề
- 📊 **Theo dõi tiến độ** - Thống kê chi tiết về quá trình học

### 👨‍💼 Cho Quản trị viên

- 👥 **Quản lý người dùng** - CRUD operations cho users
- 📖 **Quản lý từ điển** - Thêm/sửa/xóa từ vựng, upload CSV
- 📁 **Quản lý tài liệu** - RAG document management
- 📈 **Thống kê hệ thống** - Dashboard tổng hợp

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm hoặc pnpm
- Backend server (port 8000)

### Installation

```bash
# Clone repository
git clone https://github.com/QuocTuan1432004/aivory-fe.git
cd aivory-fe

# Install dependencies
npm install

# Setup environment
cp .env.example .env.local
# Edit .env.local và cập nhật NEXT_PUBLIC_API_URL

# Run development server
npm run dev
```

Server sẽ chạy tại `http://localhost:3000`

## 🔧 Configuration

### Environment Variables

Tạo file `.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Đối với production:

```bash
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

## 📚 Documentation

- **[QUICK_START.md](./QUICK_START.md)** - Hướng dẫn bắt đầu nhanh
- **[API_INTEGRATION.md](./API_INTEGRATION.md)** - Chi tiết tích hợp API
- **[API_TYPES.md](./API_TYPES.md)** - Reference cho API types
- **[INTEGRATION_SUMMARY.md](./INTEGRATION_SUMMARY.md)** - Tóm tắt tích hợp
- **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - ⚠️ Khắc phục sự cố

## 🏗️ Tech Stack

### Core

- **Framework**: Next.js 15.5 (App Router)
- **UI Library**: React 19.2
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4.1

### UI Components

- **Radix UI** - Headless component primitives
- **shadcn/ui** - Re-usable components
- **Lucide React** - Icon library

### Form & Validation

- **React Hook Form** - Form management
- **Zod** - Schema validation

### Charts

- **Chart.js** - Chart visualization
- **Recharts** - React chart library

### Analytics

- **Vercel Analytics** - Web analytics

## 📁 Project Structure

```
aivory-fe/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home/Auth page
│   ├── dashboard/         # User dashboard
│   │   ├── page.tsx       # Dashboard overview
│   │   ├── chat/          # Chat interface
│   │   ├── dictionary/    # Dictionary search
│   │   ├── grammar/       # Grammar checker
│   │   ├── pronunciation/ # Pronunciation practice
│   │   ├── topics/        # Topic-based learning
│   │   └── documents/     # RAG documents
│   └── admin/             # Admin panel
│       ├── page.tsx       # Admin overview
│       ├── users/         # User management
│       ├── words/         # Dictionary management
│       └── statistics/    # System statistics
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── auth-form.tsx     # Authentication form
│   ├── chat-interface.tsx
│   ├── dictionary-search.tsx
│   ├── grammar-checker.tsx
│   └── ...
├── lib/                   # Utilities
│   ├── api.ts            # API service layer ⭐
│   ├── storage.ts        # LocalStorage helpers
│   ├── utils.ts          # Utility functions
│   └── mock-data.ts      # Mock data
├── hooks/                 # Custom React hooks
├── public/               # Static assets
└── styles/               # Global styles
```

## 🔐 Authentication

Hệ thống sử dụng JWT token-based authentication:

1. User login/register → Backend trả về `access_token`
2. Token được lưu vào `localStorage`
3. Mọi API request tự động gửi token trong header

```typescript
// Auto-generated header
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 🌐 API Integration

### Available Endpoints

#### Auth

- `POST /auth/register` - Đăng ký
- `POST /auth/login` - Đăng nhập

#### Dictionary

- `GET /dictionary/search?word={word}` - Tìm từ
- Admin CRUD operations

#### Grammar

- `POST /grammar/check` - Kiểm tra ngữ pháp

#### Chat

- `POST /chat/send` - Chat với AI

### Usage Example

```typescript
import { api } from "@/lib/api";

// Login
const response = await api.auth.login({
  email: "user@example.com",
  password: "password",
});

// Search word
const result = await api.dictionary.search("hello");

// Check grammar
const grammar = await api.grammar.check({
  text: "I goes to school",
});

// Chat
const chat = await api.chat.send({
  message: "Hello!",
});
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run linter
npm run lint

# Build for production
npm run build

# Start production server
npm start
```

## 🎨 UI/UX Features

- ✨ Modern gradient design
- 🌙 Dark mode support (via theme-provider)
- 📱 Fully responsive
- 🎭 Smooth animations
- ♿ Accessible components
- 🎯 Intuitive navigation

## 🔄 State Management

- **LocalStorage** - Persistent data storage
- **React Hooks** - Component state
- **Context API** - Theme management

## 📊 Key Components

### Auth Form

- Login/Register forms
- Form validation
- Error handling
- API integration

### Chat Interface

- Real-time chat with AI
- Voice input support (Web Speech API)
- Text-to-speech output
- Multiple learning modes

### Dictionary Search

- Word lookup
- Save favorite words
- CEFR level indicators
- API-powered results

### Grammar Checker

- Text analysis
- Grammar correction
- Detailed explanations
- Score system

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
NEXT_PUBLIC_API_URL=https://your-backend-url.com
```

### Manual Deployment

```bash
# Build
npm run build

# The output is in .next folder
# Deploy .next folder to your hosting
```

## 🐛 Troubleshooting

### Port 3000 already in use

```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
PORT=3001 npm run dev
```

### CORS errors

Đảm bảo backend có CORS configuration:

```python
# FastAPI example
allow_origins=["http://localhost:3000"]
```

### API connection errors

1. Check backend đang chạy
2. Check `.env.local` có đúng URL
3. Check network tab trong DevTools

## 📝 Scripts

```json
{
  "dev": "next dev", // Development server
  "build": "next build", // Production build
  "start": "next start", // Production server
  "lint": "eslint ." // Run linter
}
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Team

- **Owner**: QuocTuan1432004
- **Repository**: [aivory-fe](https://github.com/QuocTuan1432004/aivory-fe)

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Radix UI](https://www.radix-ui.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vercel](https://vercel.com/)

## 📞 Support

Nếu gặp vấn đề, vui lòng:

1. Check [QUICK_START.md](./QUICK_START.md)
2. Check [API_INTEGRATION.md](./API_INTEGRATION.md)
3. Open an issue on GitHub
4. Check browser DevTools console

---

**Made with ❤️ by Aivory Team**

🌟 **Star this repo if you find it helpful!**
