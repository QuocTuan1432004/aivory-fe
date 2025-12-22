# Aivory Frontend - API Integration Guide

## 🔗 Tích hợp API Backend

### 1. Cấu hình Backend URL

Tạo file `.env.local` trong thư mục root:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Hoặc thay đổi URL của backend nếu deploy trên server khác:

```bash
NEXT_PUBLIC_API_URL=https://your-backend-domain.com
```

### 2. Cấu trúc API Service

File `lib/api.ts` chứa tất cả các API endpoints:

#### Auth API

- `POST /auth/register` - Đăng ký tài khoản mới
- `POST /auth/login` - Đăng nhập

#### Dictionary API

- `GET /dictionary/search?word={word}` - Tìm kiếm từ
- Admin endpoints:
  - `GET /dictionary/admin/ev/words` - Lấy danh sách từ E->V
  - `POST /dictionary/admin/ev/words` - Tạo từ mới E->V
  - `PUT /dictionary/admin/ev/words/{id}` - Cập nhật từ E->V
  - `DELETE /dictionary/admin/ev/words/{id}` - Xóa từ E->V
  - `GET /dictionary/admin/ve/words` - Lấy danh sách từ V->E
  - `POST /dictionary/admin/ve/words` - Tạo từ mới V->E
  - `PUT /dictionary/admin/ve/words/{id}` - Cập nhật từ V->E
  - `DELETE /dictionary/admin/ve/words/{id}` - Xóa từ V->E
  - `POST /dictionary/admin/ev/upload-csv` - Upload CSV E->V
  - `POST /dictionary/admin/ve/upload-csv` - Upload CSV V->E

#### Grammar API

- `POST /grammar/check` - Kiểm tra ngữ pháp

#### Chat API

- `POST /chat/send` - Gửi tin nhắn chat với AI

### 3. Sử dụng API trong Components

```typescript
import { api } from "@/lib/api";

// Login
const response = await api.auth.login({ email, password });

// Search word
const result = await api.dictionary.search("hello");

// Check grammar
const grammarResult = await api.grammar.check({ text: "Your text here" });

// Chat with AI
const chatResponse = await api.chat.send({ message: "Hello" });
```

### 4. Authentication Flow

1. User đăng nhập/đăng ký → Backend trả về `access_token`
2. Token được lưu vào `localStorage` với key `auth_token`
3. Mọi API request sau đó tự động gửi token trong header: `Authorization: Bearer {token}`

### 5. Các Components đã được tích hợp API

✅ **Auth Form** (`components/auth-form.tsx`)

- Login/Register với backend API
- Lưu token tự động

✅ **Chat Interface** (`components/chat-interface.tsx`)

- Gửi tin nhắn qua API backend
- Không cần Vercel AI Gateway

✅ **Grammar Checker** (`components/grammar-checker.tsx`)

- Kiểm tra ngữ pháp qua API backend

✅ **Dictionary Search** (`components/dictionary-search.tsx`)

- Tìm kiếm từ qua API backend

### 6. Error Handling

Tất cả API calls đều có error handling:

```typescript
try {
  const response = await api.auth.login({ email, password });
  // Success
} catch (error: any) {
  console.error(error.message);
  // Show error to user
}
```

### 7. Testing

1. Chạy backend server (port 8000)
2. Chạy frontend: `npm run dev`
3. Mở browser: `http://localhost:3000`
4. Test các tính năng:
   - Đăng ký/đăng nhập
   - Tìm kiếm từ điển
   - Chat với AI
   - Kiểm tra ngữ pháp

### 8. CORS Configuration

Backend cần enable CORS cho frontend origin:

```python
# Backend code (FastAPI example)
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 9. Production Deployment

Update `.env.local` với production backend URL:

```bash
NEXT_PUBLIC_API_URL=https://api.aivory.com
```

### 10. API Response Types

TypeScript interfaces trong `lib/api.ts`:

```typescript
interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

interface SearchWordResponse {
  words: DictionaryWord[];
}

interface GrammarCheckResponse {
  corrected_text: string;
  explanation: string;
}

interface SendChatResponse {
  response: string;
}
```

## 🚀 Quick Start

```bash
# 1. Clone project
git clone <repo-url>
cd aivory-fe

# 2. Install dependencies
npm install

# 3. Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# 4. Run dev server
npm run dev

# 5. Open browser
# http://localhost:3000
```

## 📝 Notes

- Token tự động được thêm vào mọi API request cần authentication
- Nếu token hết hạn, user sẽ bị redirect về trang login
- Tất cả API endpoints đều có TypeScript types đầy đủ
- Error messages được hiển thị rõ ràng cho user
