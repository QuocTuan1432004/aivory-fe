# 🚀 Quick Start Guide - API Integration

## Bước 1: Setup môi trường

```bash
# 1. Tạo file .env.local (nếu chưa có)
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# 2. Install dependencies (nếu cần)
npm install
```

## Bước 2: Chạy Backend

```bash
# Đảm bảo backend đang chạy trên port 8000
# Backend phải có CORS enabled cho http://localhost:3000
```

## Bước 3: Chạy Frontend

```bash
npm run dev
# Server sẽ chạy trên http://localhost:3000
```

## 📝 Test Checklist

### ✅ Authentication

1. Mở http://localhost:3000
2. Click "Đăng ký ngay"
3. Điền thông tin và đăng ký
4. Đăng xuất và đăng nhập lại

### ✅ Dictionary

1. Vào Dashboard → Từ điển
2. Nhập từ tiếng Anh (ví dụ: "hello")
3. Click "Tìm kiếm"
4. Kiểm tra kết quả hiển thị

### ✅ Chat

1. Vào Dashboard → Chat với AI
2. Gửi tin nhắn: "Hello, how are you?"
3. Chờ phản hồi từ AI
4. Kiểm tra conversation flow

### ✅ Grammar

1. Vào Dashboard → Kiểm tra ngữ pháp
2. Nhập câu: "I goes to school"
3. Click "Phân tích"
4. Kiểm tra kết quả sửa lỗi

## 🔧 Troubleshooting

### Lỗi: "Failed to fetch"

**Nguyên nhân**: Backend không chạy hoặc sai URL
**Giải pháp**:

```bash
# 1. Check backend đang chạy
curl http://localhost:8000

# 2. Check .env.local
cat .env.local
```

### Lỗi: "CORS error"

**Nguyên nhân**: Backend chưa enable CORS
**Giải pháp**: Thêm CORS middleware vào backend:

```python
# FastAPI example
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Lỗi: "Unauthorized" 401

**Nguyên nhân**: Token không hợp lệ hoặc hết hạn
**Giải pháp**:

```javascript
// Đăng xuất và đăng nhập lại
localStorage.removeItem("auth_token");
// Hoặc mở DevTools → Application → Local Storage → Clear
```

### Lỗi: "Network error"

**Nguyên nhân**: Không kết nối được với backend
**Giải pháp**:

```bash
# Check network trong DevTools (F12)
# Tab: Network
# Xem request có được gửi không
# Check response status code
```

## 🎯 API Usage Examples

### Login

```typescript
import { api } from "@/lib/api";

const response = await api.auth.login({
  email: "user@example.com",
  password: "password123",
});
// Token được lưu tự động
console.log(response.user);
```

### Search Word

```typescript
const result = await api.dictionary.search("hello");
console.log(result.words);
```

### Check Grammar

```typescript
const result = await api.grammar.check({
  text: "I goes to school",
});
console.log(result.corrected_text);
console.log(result.explanation);
```

### Chat

```typescript
const response = await api.chat.send({
  message: "Hello, how are you?",
});
console.log(response.response);
```

## 📊 Browser DevTools Tips

### Check API Requests

1. Mở DevTools (F12)
2. Tab "Network"
3. Filter: "Fetch/XHR"
4. Gửi request từ UI
5. Click vào request để xem details:
   - Request headers (có token không?)
   - Response data
   - Status code

### Check LocalStorage

1. DevTools → Application tab
2. Storage → Local Storage
3. Xem `auth_token` có được lưu không

### Check Console Errors

1. DevTools → Console tab
2. Xem có error message nào không
3. Click vào error để xem stack trace

## 🌐 Environment Variables

### Development

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Production

```bash
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

## 📦 Files Changed

### Created

- ✅ `lib/api.ts` - API service layer
- ✅ `.env.local` - Environment config
- ✅ `.env.example` - Example config
- ✅ `API_INTEGRATION.md` - Documentation
- ✅ `INTEGRATION_SUMMARY.md` - Summary
- ✅ `QUICK_START.md` - This file

### Modified

- ✅ `components/auth-form.tsx` - API integration
- ✅ `components/chat-interface.tsx` - API integration
- ✅ `components/grammar-checker.tsx` - API integration
- ✅ `components/dictionary-search.tsx` - API integration
- ✅ `.gitignore` - Added .env files

## 🎉 Success Indicators

✅ Frontend chạy không có error
✅ Login thành công và redirect đúng page
✅ Token được lưu vào localStorage
✅ API requests có Authorization header
✅ Dictionary search trả về kết quả
✅ Chat gửi tin nhắn thành công
✅ Grammar check trả về corrected text

## 📞 Need Help?

1. Check `INTEGRATION_SUMMARY.md` cho overview
2. Check `API_INTEGRATION.md` cho chi tiết technical
3. Check browser console cho errors
4. Check network tab cho failed requests
5. Check backend logs

---

**Happy coding! 🚀**
