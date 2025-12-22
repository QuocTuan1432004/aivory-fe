# 🔧 Troubleshooting Guide

## Common Errors and Solutions

### 1. "Cannot read properties of undefined (reading 'role')"

**Cause**: User object in localStorage không có thuộc tính `role` hoặc bị corrupted.

**Solution**: ✅ FIXED

- Đã thêm validation trong `getCurrentUser()` function
- Tự động clear invalid user data
- Thêm optional chaining (`?.`) khi access `role`

**Manual Fix** (nếu vẫn gặp lỗi):

```javascript
// Mở browser console (F12) và chạy:
localStorage.clear();
// Sau đó reload trang
```

---

### 2. CORS Error

**Error Message**:

```
Access to fetch at 'http://localhost:8000/auth/login' from origin 'http://localhost:3000'
has been blocked by CORS policy
```

**Cause**: Backend chưa enable CORS hoặc không cho phép origin của frontend.

**Solution**:

#### FastAPI Backend

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

#### Express Backend

```javascript
const cors = require("cors");

app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:3001"],
    credentials: true,
  })
);
```

---

### 3. 401 Unauthorized Error

**Error Message**:

```
HTTP error! status: 401
```

**Cause**: Token không hợp lệ hoặc đã hết hạn.

**Solution**:

```javascript
// Clear token và login lại
localStorage.removeItem("auth_token");
localStorage.removeItem("language_learning_current_user");
// Reload trang và login lại
```

---

### 4. Connection Refused / Network Error

**Error Message**:

```
Failed to fetch
net::ERR_CONNECTION_REFUSED
```

**Cause**: Backend server không chạy.

**Solution**:

1. Check backend đang chạy:

   ```bash
   # Test với curl
   curl http://localhost:8000/health
   ```

2. Nếu không chạy, start backend:

   ```bash
   # Ví dụ cho Python FastAPI
   uvicorn main:app --reload --port 8000
   ```

3. Check `.env.local` có đúng URL:
   ```bash
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

---

### 5. Port 3000 Already in Use

**Message**:

```
⚠ Port 3000 is in use, using port 3001 instead
```

**Solution Options**:

#### Option 1: Kill process using port 3000

```powershell
# Windows PowerShell
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process

# Or use npx
npx kill-port 3000
```

#### Option 2: Use different port

```bash
# Run on specific port
PORT=3001 npm run dev
```

#### Option 3: Let Next.js auto-select port

- Just continue using port 3001
- Update CORS on backend to allow port 3001

---

### 6. Environment Variable Not Found

**Error**: API calls to `undefined/auth/login`

**Cause**: `.env.local` chưa được tạo hoặc không đúng format.

**Solution**:

1. Tạo file `.env.local` trong root directory:

   ```bash
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

2. Restart dev server:

   ```bash
   # Stop với Ctrl+C
   npm run dev
   ```

3. Verify trong browser console:
   ```javascript
   console.log(process.env.NEXT_PUBLIC_API_URL);
   // Should print: http://localhost:8000
   ```

---

### 7. Invalid JSON in localStorage

**Error**:

```
SyntaxError: Unexpected token in JSON at position X
```

**Cause**: localStorage data bị corrupted.

**Solution**:

```javascript
// Clear all localStorage
localStorage.clear();

// Or clear specific keys
localStorage.removeItem("language_learning_current_user");
localStorage.removeItem("auth_token");
```

---

### 8. 422 Unprocessable Entity (Login)

**Error**:

```
POST /auth/login HTTP/1.1" 422 Unprocessable Entity
```

**Cause**: Backend expects different request format (form-data vs JSON, or username vs email).

**Solution**: ✅ FIXED

- Login endpoint now uses `application/x-www-form-urlencoded` format
- Sends `username` field (FastAPI OAuth2 standard)
- Email is mapped to username field

**Backend Requirements** (FastAPI OAuth2):

```python
# Backend expects form data:
username: str  # Email address
password: str
```

**If still failing**, check backend expects JSON:

```typescript
// Try this format in lib/api.ts
body: JSON.stringify({
  username: data.email,
  password: data.password,
});
```

---

### 9. 422 Unprocessable Entity (Chat/Grammar)

**Error**:

```
POST /chat/send HTTP/1.1" 422 Unprocessable Entity
POST /grammar/check HTTP/1.1" 422 Unprocessable Entity
```

**Cause**: Backend expects different field names in request body.

**Common Field Name Variations**:

Chat endpoint might expect:

- `{ message: "..." }` ✅ Current
- `{ text: "..." }`
- `{ content: "..." }`
- `{ query: "..." }`

**Solution**: Check backend API and update `lib/api.ts`:

```typescript
// For chat - if backend expects "text"
const requestBody = { text: data.message };

// For grammar - if backend expects "input_text"
const requestBody = { input_text: data.text };
```

**Debug Steps**:

1. Check browser console for request/response
2. Check backend logs for expected format
3. Update field names in `lib/api.ts`

---

### 10. Module Not Found

**Error**:

```
Module not found: Can't resolve '@/lib/api'
```

**Solution**:

1. Check file exists: `lib/api.ts`
2. Restart dev server:
   ```bash
   npm run dev
   ```
3. Clear Next.js cache:
   ```bash
   rm -rf .next
   npm run dev
   ```

---

### 9. TypeScript Errors

**Error**: Type errors in IDE

**Solution**:

1. Restart TypeScript server in VSCode:

   - `Ctrl+Shift+P`
   - Type: "TypeScript: Restart TS Server"

2. Regenerate types:
   ```bash
   npx next dev
   # Wait for compilation to finish
   ```

---

### 10. API Response Format Mismatch

**Error**: Data not displaying correctly

**Cause**: Backend response format khác với expected format.

**Debug Steps**:

1. Open DevTools (F12)
2. Go to Network tab
3. Filter: Fetch/XHR
4. Click on failed request
5. Check "Response" tab

**Check Response Format**:

```javascript
// Expected format for login
{
  "access_token": "eyJ...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "name": "John",
    "email": "john@example.com",
    "role": "user",
    "level": "B1"
  }
}
```

---

## Debugging Tips

### 1. Check Browser Console

```
F12 → Console tab
```

Look for:

- Error messages (red)
- Warning messages (yellow)
- API responses

### 2. Check Network Tab

```
F12 → Network tab → Fetch/XHR filter
```

Check:

- Request URL
- Request Method
- Request Headers (Authorization?)
- Request Payload
- Response Status
- Response Data

### 3. Check localStorage

```javascript
// In browser console
localStorage.getItem("auth_token");
localStorage.getItem("language_learning_current_user");

// View all
Object.keys(localStorage);
```

### 4. Test Backend Directly

```bash
# Test login endpoint
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'
```

### 5. Enable Verbose Logging

```javascript
// Add to lib/api.ts for debugging
console.log("API Request:", method, url, body);
console.log("API Response:", response);
```

---

## Prevention Best Practices

### 1. Always Validate User Data

```typescript
if (user && user.role) {
  // Safe to use user.role
}
```

### 2. Use Optional Chaining

```typescript
const role = user?.role ?? "user";
```

### 3. Handle Errors Gracefully

```typescript
try {
  const result = await api.auth.login(data);
} catch (error: any) {
  console.error("Login failed:", error.message);
  showErrorToUser(error.message);
}
```

### 4. Clear Invalid Data

```typescript
if (!isValidUserData(userData)) {
  localStorage.clear();
  router.push("/");
}
```

---

## Quick Health Check

Run these checks when something goes wrong:

```bash
# 1. Backend running?
curl http://localhost:8000/health

# 2. Frontend running?
# Check browser: http://localhost:3000

# 3. Environment variables set?
cat .env.local

# 4. Clean restart
rm -rf .next
rm -rf node_modules/.cache
npm run dev
```

---

## Getting Help

If you still have issues:

1. **Check Documentation**

   - `README.md`
   - `QUICK_START.md`
   - `API_INTEGRATION.md`

2. **Check Logs**

   - Browser console (F12)
   - Terminal output
   - Backend logs

3. **Common Fixes**

   - Clear localStorage
   - Restart both servers
   - Check .env.local
   - Verify backend CORS

4. **Report Issue**
   - Include error message
   - Include browser console output
   - Include steps to reproduce
   - Include environment (OS, Node version, etc.)

---

**Remember**: Most issues are related to:

- ❌ Backend not running
- ❌ Wrong API URL in .env.local
- ❌ CORS not configured
- ❌ Invalid data in localStorage
- ❌ Token expired

Always check these first! ✅
