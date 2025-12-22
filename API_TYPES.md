# 📘 API Types Reference

## Authentication Types

### RegisterRequest

```typescript
interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}
```

**Example**:

```typescript
const data: RegisterRequest = {
  name: "John Doe",
  email: "john@example.com",
  password: "securePassword123",
};
```

### LoginRequest

```typescript
interface LoginRequest {
  email: string;
  password: string;
}
```

**Example**:

```typescript
const data: LoginRequest = {
  email: "john@example.com",
  password: "securePassword123",
};
```

### AuthResponse

```typescript
interface AuthResponse {
  access_token: string;
  token_type: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: "user" | "admin";
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    avatar?: string;
    created_at: string;
  };
}
```

**Example Response**:

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "level": "B1",
    "avatar": "https://example.com/avatar.jpg",
    "created_at": "2025-01-01T00:00:00Z"
  }
}
```

---

## Dictionary Types

### DictionaryWord

```typescript
interface DictionaryWord {
  id: number;
  word: string;
  meaning_vi: string;
  pronunciation: string;
  part_of_speech: string;
  example: string;
  cefr_level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  embedding_id: string;
}
```

**Example**:

```json
{
  "id": 1,
  "word": "beautiful",
  "meaning_vi": "đẹp",
  "pronunciation": "/ˈbjuː.tɪ.fəl/",
  "part_of_speech": "adjective",
  "example": "She has a beautiful smile.",
  "cefr_level": "A2",
  "embedding_id": "emb_123456"
}
```

### SearchWordResponse

```typescript
interface SearchWordResponse {
  words: DictionaryWord[];
}
```

**Example Response**:

```json
{
  "words": [
    {
      "id": 1,
      "word": "hello",
      "meaning_vi": "xin chào",
      "pronunciation": "/həˈloʊ/",
      "part_of_speech": "interjection",
      "example": "Hello! How are you?",
      "cefr_level": "A1",
      "embedding_id": "emb_123"
    }
  ]
}
```

---

## Grammar Types

### GrammarCheckRequest

```typescript
interface GrammarCheckRequest {
  text: string;
}
```

**Example**:

```typescript
const data: GrammarCheckRequest = {
  text: "I goes to school every day",
};
```

### GrammarCheckResponse

```typescript
interface GrammarCheckResponse {
  corrected_text: string;
  explanation: string;
}
```

**Example Response**:

```json
{
  "corrected_text": "I go to school every day",
  "explanation": "The verb 'go' should not have an 's' when the subject is 'I'. The correct form is 'I go' not 'I goes'."
}
```

---

## Chat Types

### SendChatRequest

```typescript
interface SendChatRequest {
  message: string;
}
```

**Example**:

```typescript
const data: SendChatRequest = {
  message: "Hello! Can you help me learn English?",
};
```

### SendChatResponse

```typescript
interface SendChatResponse {
  response: string;
}
```

**Example Response**:

```json
{
  "response": "Hello! Of course, I'd be happy to help you learn English. What would you like to start with today?"
}
```

---

## Usage Examples

### Complete Auth Flow

```typescript
import { api } from "@/lib/api";

// Register
try {
  const registerData: RegisterRequest = {
    name: "John Doe",
    email: "john@example.com",
    password: "securePass123",
  };

  const response = await api.auth.register(registerData);
  console.log("Token:", response.access_token);
  console.log("User:", response.user);
  // Token automatically saved to localStorage
} catch (error) {
  console.error("Registration failed:", error.message);
}

// Login
try {
  const loginData: LoginRequest = {
    email: "john@example.com",
    password: "securePass123",
  };

  const response = await api.auth.login(loginData);
  console.log("Logged in as:", response.user.name);
} catch (error) {
  console.error("Login failed:", error.message);
}

// Logout
api.auth.logout();
```

### Dictionary Search

```typescript
import { api } from "@/lib/api";

try {
  const result = await api.dictionary.search("beautiful");

  if (result.words.length > 0) {
    const word = result.words[0];
    console.log("Word:", word.word);
    console.log("Meaning:", word.meaning_vi);
    console.log("Pronunciation:", word.pronunciation);
    console.log("Level:", word.cefr_level);
    console.log("Example:", word.example);
  } else {
    console.log("No results found");
  }
} catch (error) {
  console.error("Search failed:", error.message);
}
```

### Grammar Check

```typescript
import { api } from "@/lib/api";

try {
  const result = await api.grammar.check({
    text: "I goes to school every day",
  });

  console.log("Original:", "I goes to school every day");
  console.log("Corrected:", result.corrected_text);
  console.log("Explanation:", result.explanation);
} catch (error) {
  console.error("Grammar check failed:", error.message);
}
```

### Chat

```typescript
import { api } from "@/lib/api";

try {
  const response = await api.chat.send({
    message: "How do I use present perfect tense?",
  });

  console.log("AI:", response.response);
} catch (error) {
  console.error("Chat failed:", error.message);
}
```

---

## Admin Dictionary Operations

### List Words (E->V)

```typescript
const words = await api.dictionary.admin.listWords();
console.log("Total words:", words.length);
```

### Create Word (E->V)

```typescript
const newWord = await api.dictionary.admin.createEvWord({
  word: "amazing",
  meaning_vi: "tuyệt vời",
  pronunciation: "/əˈmeɪ.zɪŋ/",
  part_of_speech: "adjective",
  example: "This view is amazing!",
  cefr_level: "B1",
});
console.log("Created:", newWord);
```

### Update Word (E->V)

```typescript
const updatedWord = await api.dictionary.admin.updateEvWord(1, {
  meaning_vi: "rất tuyệt vời, đáng kinh ngạc",
});
console.log("Updated:", updatedWord);
```

### Delete Word (E->V)

```typescript
await api.dictionary.admin.deleteEvWord(1);
console.log("Deleted successfully");
```

### Upload CSV (E->V)

```typescript
const fileInput = document.querySelector('input[type="file"]');
const file = fileInput.files[0];

const result = await api.dictionary.admin.uploadEvCsv(file);
console.log(result.message);
```

---

## Error Handling

### Standard Error Response

```typescript
interface ErrorResponse {
  message: string;
}
```

### Handling Errors

```typescript
try {
  const result = await api.dictionary.search("test");
} catch (error: any) {
  // error.message contains the error description
  console.error("Error:", error.message);

  // Show to user
  alert(`Error: ${error.message}`);
}
```

### Common Error Messages

- `"Email hoặc mật khẩu không đúng"` - Invalid credentials
- `"Token không hợp lệ"` - Invalid/expired token
- `"Không tìm thấy từ này"` - Word not found
- `"Lỗi khi tìm kiếm từ"` - Search error
- `"An error occurred"` - Generic error

---

## HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized (need login)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Headers

### Request Headers (Auto-generated)

```typescript
{
  'Content-Type': 'application/json',
  'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
}
```

### Response Headers

```typescript
{
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*'
}
```

---

## Best Practices

### 1. Always handle errors

```typescript
try {
  const result = await api.dictionary.search(word);
  // Success handling
} catch (error: any) {
  // Error handling
  console.error(error.message);
  setErrorMessage(error.message);
}
```

### 2. Check response before using

```typescript
const result = await api.dictionary.search(word);
if (result.words && result.words.length > 0) {
  // Use result
} else {
  // Handle no results
}
```

### 3. Loading states

```typescript
const [loading, setLoading] = useState(false);

const handleSearch = async () => {
  setLoading(true);
  try {
    const result = await api.dictionary.search(word);
    // Use result
  } catch (error) {
    // Handle error
  } finally {
    setLoading(false);
  }
};
```

### 4. Type safety

```typescript
// Use types
const request: GrammarCheckRequest = {
  text: userInput,
};

// TypeScript will catch errors at compile time
const response: GrammarCheckResponse = await api.grammar.check(request);
```

---

**For full implementation details, see `lib/api.ts`**
