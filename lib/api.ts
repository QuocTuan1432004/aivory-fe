// API Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Flag to prevent multiple simultaneous refresh attempts
let isRefreshing = false;
let refreshPromise: Promise<any> | null = null;

// Helper function to handle API responses with auto token refresh
async function handleResponse<T>(
  response: Response,
  allowNotFound: boolean = false
): Promise<T> {
  // If 401 Unauthorized and we have a refresh token, try to refresh
  if (response.status === 401 && !isRefreshing) {
    const refreshToken = getRefreshToken();

    if (refreshToken) {
      console.log("🔄 Access token expired, attempting refresh...");

      // Prevent multiple refresh attempts
      if (!refreshPromise) {
        isRefreshing = true;
        refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        })
          .then(async (res) => {
            if (res.ok) {
              const data = await res.json();
              saveTokens(data.access_token, data.refresh_token);
              console.log("✅ Token refreshed successfully");
              return data;
            } else {
              // Refresh failed, clear tokens and redirect to login
              console.error("❌ Token refresh failed");
              clearTokens();
              if (typeof window !== "undefined") {
                window.location.href = "/";
              }
              throw new Error("Session expired. Please login again.");
            }
          })
          .catch((error) => {
            console.error("❌ Token refresh error:", error);
            clearTokens();
            if (typeof window !== "undefined") {
              window.location.href = "/";
            }
            throw error;
          })
          .finally(() => {
            isRefreshing = false;
            refreshPromise = null;
          });
      }

      // Wait for refresh to complete, then retry original request
      try {
        await refreshPromise;
        // Don't retry here, let the caller handle it
        // Just throw 401 so caller knows to retry
        throw new Error("Token refreshed, please retry request");
      } catch (error) {
        throw error;
      }
    }
  }

  if (!response.ok) {
    // Try to get error details
    let errorData;
    const contentType = response.headers.get("content-type");

    try {
      if (contentType?.includes("application/json")) {
        errorData = await response.json();
      } else {
        const text = await response.text();
        errorData = { message: text || "Unknown error" };
      }
    } catch {
      errorData = { message: "Failed to parse error response" };
    }

    // For search endpoints, return empty result for common "not found" scenarios
    if (
      allowNotFound &&
      (response.status === 404 ||
        response.status === 422 ||
        response.status === 400)
    ) {
      return { words: [] } as T;
    }

    // Log error details for unexpected errors only (skip common 404s)
    if (response.status !== 404) {
      console.error("API Error Details:", {
        status: response.status,
        statusText: response.statusText,
        url: response.url,
        contentType: contentType,
        errorData: errorData,
      });
    }

    // FastAPI validation errors are in 'detail' field
    const errorMessage =
      errorData.detail ||
      errorData.message ||
      `HTTP error! status: ${response.status}`;

    throw new Error(
      typeof errorMessage === "string"
        ? errorMessage
        : JSON.stringify(errorMessage)
    );
  }
  return response.json();
}

// Declare getRefreshToken, saveTokens, clearTokens before they're used// Helper function to get auth token
function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

// Helper function to get refresh token
function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("refresh_token");
}

// Helper function to save tokens
function saveTokens(accessToken: string, refreshToken?: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("auth_token", accessToken);
  if (refreshToken) {
    localStorage.setItem("refresh_token", refreshToken);
  }
}

// Helper function to clear tokens
function clearTokens() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("auth_token");
  localStorage.removeItem("refresh_token");
}

// Helper function to create headers
function createHeaders(includeAuth: boolean = false): HeadersInit {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  return headers;
}

// Wrapper for authenticated requests with auto-retry after token refresh
async function fetchWithAuth<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  try {
    const response = await fetch(url, options);
    return await handleResponse<T>(response);
  } catch (error: any) {
    // If token was refreshed, retry request once with new token
    if (error.message?.includes("Token refreshed")) {
      console.log("🔄 Retrying request with refreshed token...");

      // Update Authorization header with new token
      const updatedOptions = { ...options };
      const newToken = getAuthToken();

      if (newToken && updatedOptions.headers) {
        const headers = new Headers(updatedOptions.headers);
        headers.set("Authorization", `Bearer ${newToken}`);
        updatedOptions.headers = headers;
      }

      const retryResponse = await fetch(url, updatedOptions);
      return await handleResponse<T>(retryResponse);
    }
    throw error;
  }
}

// ==================== Auth API ====================

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  user?: {
    id: number;
    name: string;
    email: string;
    role: "user" | "admin";
    level?: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    avatar?: string;
    created_at: string;
    is_locked?: boolean;
  };
}

export const authApi = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: createHeaders(),
      body: JSON.stringify(data),
    });
    const result = await handleResponse<AuthResponse>(response);
    // Save tokens to localStorage
    if (result.access_token) {
      saveTokens(result.access_token, result.refresh_token);
    }
    return result;
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    // FastAPI OAuth2 requires form-data with username/password
    // If backend expects JSON, uncomment below and comment out form-data section:
    // const response = await fetch(`${API_BASE_URL}/auth/login`, {
    //   method: 'POST',
    //   headers: createHeaders(),
    //   body: JSON.stringify({ username: data.email, password: data.password }),
    // })

    const formData = new URLSearchParams();
    formData.append("username", data.email); // OAuth2 uses 'username' field
    formData.append("password", data.password);

    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    });
    const result = await handleResponse<AuthResponse>(response);
    // Save tokens to localStorage
    if (result.access_token) {
      saveTokens(result.access_token, result.refresh_token);
    }
    return result;
  },

  // Refresh access token using refresh token
  refreshToken: async (): Promise<AuthResponse> => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: createHeaders(),
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    const result = await handleResponse<AuthResponse>(response);
    // Save new tokens
    if (result.access_token) {
      saveTokens(result.access_token, result.refresh_token);
    }
    return result;
  },

  logout: async () => {
    const refreshToken = getRefreshToken();

    // Call backend logout if refresh token exists
    if (refreshToken) {
      try {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: "POST",
          headers: createHeaders(),
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
      } catch (error) {
        console.error("Logout error:", error);
      }
    }

    // Clear all tokens and user data
    clearTokens();
    localStorage.removeItem("language_learning_current_user");
  },

  // Get current user info
  me: async (): Promise<AuthResponse["user"]> => {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: "GET",
      headers: createHeaders(true),
    });
    return handleResponse<AuthResponse["user"]>(response);
  },

  // Admin endpoints
  admin: {
    listUsers: async (): Promise<AuthResponse["user"][]> => {
      const response = await fetch(`${API_BASE_URL}/auth/admin/users`, {
        method: "GET",
        headers: createHeaders(true),
      });
      const result = await handleResponse<any>(response);
      console.log("🔍 API listUsers raw response:", result);
      console.log("🔍 Response type:", typeof result);
      console.log("🔍 Is array:", Array.isArray(result));
      console.log("🔍 Response keys:", Object.keys(result || {}));

      // If backend returns { users: [...] } or similar wrapper
      if (result && typeof result === "object" && !Array.isArray(result)) {
        if (Array.isArray(result.users)) {
          console.log("✅ Found users array in result.users");
          return result.users;
        }
        if (Array.isArray(result.data)) {
          console.log("✅ Found users array in result.data");
          return result.data;
        }
        console.warn(
          "⚠️ Response is object but no array found, returning empty array"
        );
        return [];
      }

      return Array.isArray(result) ? result : [];
    },

    lockUser: async (userId: number): Promise<{ message: string }> => {
      return fetchWithAuth<{ message: string }>(
        `${API_BASE_URL}/auth/admin/users/${userId}/lock`,
        {
          method: "PUT",
          headers: createHeaders(true),
        }
      );
    },

    unlockUser: async (userId: number): Promise<{ message: string }> => {
      return fetchWithAuth<{ message: string }>(
        `${API_BASE_URL}/auth/admin/users/${userId}/unlock`,
        {
          method: "PUT",
          headers: createHeaders(true),
        }
      );
    },

    deleteUser: async (userId: number): Promise<{ message: string }> => {
      return fetchWithAuth<{ message: string }>(
        `${API_BASE_URL}/auth/admin/users/${userId}`,
        {
          method: "DELETE",
          headers: createHeaders(true),
        }
      );
    },
  },
};

// ==================== Dictionary API ====================

export interface DictionaryWord {
  id: number;
  word: string;
  ipa?: string;
  pos?: string;
  vi_word?: string;
  meaning: string;
  meaning_vi: string;
  pronunciation: string;
  part_of_speech: string;
  example: string;
  examples?: string[];
  extended_examples?: string[];
  synonyms?: string[];
  antonyms?: string[];
  collocations?: string[];
  cefr_level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  embedding_id: string;
}

export interface SearchWordResponse {
  words: DictionaryWord[];
}

export const dictionaryApi = {
  search: async (word: string): Promise<SearchWordResponse> => {
    const response = await fetch(
      `${API_BASE_URL}/dictionary/search?word=${encodeURIComponent(word)}`,
      {
        method: "GET",
        headers: createHeaders(true),
      }
    );
    return handleResponse<SearchWordResponse>(response, true);
  },

  // Admin endpoints
  admin: {
    listWords: async (): Promise<DictionaryWord[]> => {
      const response = await fetch(
        `${API_BASE_URL}/dictionary/admin/ev/words?limit=10000`,
        {
          method: "GET",
          headers: createHeaders(true),
        }
      );
      const result = await handleResponse<any>(response);
      console.log("🔍 API listWords raw response:", result);
      console.log("🔍 Response type:", typeof result);
      console.log("🔍 Is array:", Array.isArray(result));
      console.log("🔍 Response keys:", Object.keys(result || {}));
      console.log(
        "🔍 Number of words returned:",
        Array.isArray(result) ? result.length : "not an array"
      );

      // If backend returns { words: [...] } or similar wrapper
      if (result && typeof result === "object" && !Array.isArray(result)) {
        // Try common wrapper keys
        if (Array.isArray(result.words)) {
          console.log("✅ Found words array in result.words");
          return result.words;
        }
        if (Array.isArray(result.data)) {
          console.log("✅ Found words array in result.data");
          return result.data;
        }
        if (Array.isArray(result.items)) {
          console.log("✅ Found words array in result.items");
          return result.items;
        }
        console.warn(
          "⚠️ Response is object but no array found, returning empty array"
        );
        return [];
      }

      return Array.isArray(result) ? result : [];
    },

    createEvWord: async (
      wordData: Omit<DictionaryWord, "id" | "embedding_id">
    ): Promise<DictionaryWord> => {
      const response = await fetch(
        `${API_BASE_URL}/dictionary/admin/ev/words`,
        {
          method: "POST",
          headers: createHeaders(true),
          body: JSON.stringify(wordData),
        }
      );
      return handleResponse<DictionaryWord>(response);
    },

    updateEvWord: async (
      wordId: number,
      wordData: Partial<DictionaryWord>
    ): Promise<DictionaryWord> => {
      const response = await fetch(
        `${API_BASE_URL}/dictionary/admin/ev/words/${wordId}`,
        {
          method: "PUT",
          headers: createHeaders(true),
          body: JSON.stringify(wordData),
        }
      );
      return handleResponse<DictionaryWord>(response);
    },

    deleteEvWord: async (wordId: number): Promise<void> => {
      const response = await fetch(
        `${API_BASE_URL}/dictionary/admin/ev/words/${wordId}`,
        {
          method: "DELETE",
          headers: createHeaders(true),
        }
      );
      return handleResponse<void>(response);
    },

    listVeWords: async (): Promise<DictionaryWord[]> => {
      const response = await fetch(
        `${API_BASE_URL}/dictionary/admin/ve/words?limit=10000`,
        {
          method: "GET",
          headers: createHeaders(true),
        }
      );
      const result = await handleResponse<any>(response);
      console.log(
        "🔍 VE words count:",
        Array.isArray(result) ? result.length : "not an array"
      );
      return Array.isArray(result) ? result : [];
    },

    createVeWord: async (
      wordData: Omit<DictionaryWord, "id" | "embedding_id">
    ): Promise<DictionaryWord> => {
      const response = await fetch(
        `${API_BASE_URL}/dictionary/admin/ve/words`,
        {
          method: "POST",
          headers: createHeaders(true),
          body: JSON.stringify(wordData),
        }
      );
      return handleResponse<DictionaryWord>(response);
    },

    updateVeWord: async (
      wordId: number,
      wordData: Partial<DictionaryWord>
    ): Promise<DictionaryWord> => {
      const response = await fetch(
        `${API_BASE_URL}/dictionary/admin/ve/words/${wordId}`,
        {
          method: "PUT",
          headers: createHeaders(true),
          body: JSON.stringify(wordData),
        }
      );
      return handleResponse<DictionaryWord>(response);
    },

    deleteVeWord: async (wordId: number): Promise<void> => {
      const response = await fetch(
        `${API_BASE_URL}/dictionary/admin/ve/words/${wordId}`,
        {
          method: "DELETE",
          headers: createHeaders(true),
        }
      );
      return handleResponse<void>(response);
    },

    uploadEvCsv: async (file: File): Promise<{ message: string }> => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `${API_BASE_URL}/dictionary/admin/ev/upload-csv`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${getAuthToken()}`,
          },
          body: formData,
        }
      );
      return handleResponse<{ message: string }>(response);
    },

    uploadVeCsv: async (file: File): Promise<{ message: string }> => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `${API_BASE_URL}/dictionary/admin/ve/upload-csv`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${getAuthToken()}`,
          },
          body: formData,
        }
      );
      return handleResponse<{ message: string }>(response);
    },
  },
};

// ==================== Grammar API ====================

export interface GrammarCheckRequest {
  text: string;
}

export interface GrammarCheckResponse {
  corrected_text: string;
  explanation: string | string[];
  confidence_score?: number;
  detected_errors?: number;
  suggestions?: Array<{
    message?: string;
    replacements?: string[];
    context?: string;
    offset?: number;
    length?: number;
  }>;
  error?: string;
}

export const grammarApi = {
  check: async (data: GrammarCheckRequest): Promise<GrammarCheckResponse> => {
    const response = await fetch(`${API_BASE_URL}/grammar/check`, {
      method: "POST",
      headers: createHeaders(true),
      body: JSON.stringify(data),
    });
    return handleResponse<GrammarCheckResponse>(response);
  },
};

// ==================== Chat API ====================

export interface SendChatRequest {
  message: string;
  mode?: "conversation" | "grammar" | "writing" | "vocabulary";
}

export interface SendChatResponse {
  mode: string;
  reply: string;
  explanation: string[];
  is_correct: boolean | null;
  response?: string; // Alias for compatibility
}

export const chatApi = {
  send: async (data: SendChatRequest): Promise<SendChatResponse> => {
    // Backend expects "message" and "mode" fields
    const requestBody = {
      message: data.message,
      mode: data.mode || "conversation", // Use provided mode or default to conversation
    };

    console.log("Sending chat request:", requestBody);

    const response = await fetch(`${API_BASE_URL}/chat/send`, {
      method: "POST",
      headers: createHeaders(true),
      body: JSON.stringify(requestBody),
    });

    console.log("Chat response status:", response.status, response.statusText);

    const result = await handleResponse<SendChatResponse>(response);
    console.log("Chat response:", result);

    // Map 'reply' to 'response' for compatibility
    if (result.reply && !result.response) {
      result.response = result.reply;
    }

    return result;
  },
};

// ==================== RAG/Documents API ====================

export interface RagDocument {
  id: number;
  filename: string;
  collection: string;
  size: number | null;
  uploadedAt: string;
  view_url: string;
  ask_url: string;
}

export interface RagUploadResponse {
  message: string;
  db_id?: number;
  document_id?: string;
  collection: string;
  chunks: number;
  original_filename?: string;
  filename?: string;
  type: string;
}

export interface RagAskResponse {
  file?: string;
  collection?: string;
  mode?: string;
  answer: string | { answer: string; [key: string]: any };
  sources?: any[];
  chunks_used?: number;
  strategy?: "pdf_only" | "pdf_partial" | "hybrid" | "global_only";
  context_note?: string;
  sources_used?: number;
  pdf_chunks?: number;
  global_chunks?: number;
}

export interface TrainingFile {
  filename: string;
  size_bytes: number;
  uploaded_at: string;
}

export const ragApi = {
  // User endpoints
  listFiles: async (): Promise<{ files: RagDocument[] }> => {
    const response = await fetch(`${API_BASE_URL}/rag/files`, {
      method: "GET",
      headers: createHeaders(true),
    });
    return handleResponse<{ files: RagDocument[] }>(response);
  },

  viewFile: async (docId: number): Promise<Blob> => {
    const response = await fetch(`${API_BASE_URL}/rag/view/${docId}`, {
      method: "GET",
      headers: createHeaders(true),
    });
    if (!response.ok) {
      throw new Error(`Failed to view file: ${response.statusText}`);
    }
    return response.blob();
  },

  askDocument: async (
    docId: number,
    question: string,
    useHybrid: boolean = true
  ): Promise<RagAskResponse> => {
    const formData = new URLSearchParams();
    formData.append("question", question);
    formData.append("use_hybrid", useHybrid.toString());

    const response = await fetch(`${API_BASE_URL}/rag/ask/${docId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Bearer ${getAuthToken()}`,
      },
      body: formData.toString(),
    });
    return handleResponse<RagAskResponse>(response);
  },

  // Admin endpoints
  admin: {
    uploadDocument: async (file: File): Promise<RagUploadResponse> => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API_BASE_URL}/rag/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: formData,
      });
      return handleResponse<RagUploadResponse>(response);
    },

    uploadTraining: async (file: File): Promise<RagUploadResponse> => {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API_BASE_URL}/rag/upload-training`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: formData,
      });
      return handleResponse<RagUploadResponse>(response);
    },

    deleteDocument: async (
      docId: number
    ): Promise<{ message: string; filename: string }> => {
      const response = await fetch(`${API_BASE_URL}/rag/delete/${docId}`, {
        method: "DELETE",
        headers: createHeaders(true),
      });
      return handleResponse<{ message: string; filename: string }>(response);
    },

    listTrainingFiles: async (): Promise<{
      collection: string;
      total_files: number;
      files: TrainingFile[];
    }> => {
      const response = await fetch(`${API_BASE_URL}/rag/training/list`, {
        method: "GET",
        headers: createHeaders(true),
      });
      return handleResponse<{
        collection: string;
        total_files: number;
        files: TrainingFile[];
      }>(response);
    },

    deleteTrainingFile: async (
      filename: string
    ): Promise<{
      message: string;
      filename: string;
      chunks_deleted: number;
    }> => {
      const response = await fetch(
        `${API_BASE_URL}/rag/training/delete/${encodeURIComponent(filename)}`,
        {
          method: "DELETE",
          headers: createHeaders(true),
        }
      );
      return handleResponse<{
        message: string;
        filename: string;
        chunks_deleted: number;
      }>(response);
    },

    deleteAllTraining: async (
      confirm: boolean
    ): Promise<{
      message: string;
      collection: string;
      files_deleted: number;
      warning: string;
    }> => {
      const formData = new URLSearchParams();
      formData.append("confirm", confirm.toString());

      const response = await fetch(`${API_BASE_URL}/rag/training/delete-all`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: formData.toString(),
      });
      return handleResponse<{
        message: string;
        collection: string;
        files_deleted: number;
        warning: string;
      }>(response);
    },
  },
};

// ==================== Topics API ====================

export interface Topic {
  id: number;
  user_id: number;
  name: string;
  created_at: string;
}

export interface SavedWord {
  id: number;
  word: string;
  topic_id: number | null;
  saved_at: string;
}

export interface TopicWithWords {
  topic_id: number;
  topic_name: string;
  total_words: number;
  words: Array<{
    id: number;
    word: string;
    saved_at: string;
  }>;
}

export const topicsApi = {
  // Topic management
  create: async (name: string): Promise<Topic> => {
    const response = await fetch(`${API_BASE_URL}/topics/create`, {
      method: "POST",
      headers: createHeaders(true),
      body: JSON.stringify({ name }),
    });
    return handleResponse<Topic>(response);
  },

  list: async (): Promise<Topic[]> => {
    const response = await fetch(`${API_BASE_URL}/topics/`, {
      method: "GET",
      headers: createHeaders(true),
    });
    return handleResponse<Topic[]>(response);
  },

  delete: async (topicId: number): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/topics/${topicId}`, {
      method: "DELETE",
      headers: createHeaders(true),
    });
    return handleResponse<{ message: string }>(response);
  },

  // Saved words management
  saveWord: async (word: string, topicId?: number): Promise<SavedWord> => {
    const response = await fetch(`${API_BASE_URL}/topics/saved-words`, {
      method: "POST",
      headers: createHeaders(true),
      body: JSON.stringify({ word, topic_id: topicId || null }),
    });
    return handleResponse<SavedWord>(response);
  },

  listAllSavedWords: async (): Promise<SavedWord[]> => {
    const response = await fetch(`${API_BASE_URL}/topics/saved-words`, {
      method: "GET",
      headers: createHeaders(true),
    });
    return handleResponse<SavedWord[]>(response);
  },

  listWordsInTopic: async (topicId: number): Promise<TopicWithWords> => {
    const response = await fetch(`${API_BASE_URL}/topics/${topicId}/words`, {
      method: "GET",
      headers: createHeaders(true),
    });
    return handleResponse<TopicWithWords>(response);
  },

  deleteSavedWord: async (
    savedWordId: number
  ): Promise<{ message: string }> => {
    const response = await fetch(
      `${API_BASE_URL}/topics/saved-words/${savedWordId}`,
      {
        method: "DELETE",
        headers: createHeaders(true),
      }
    );
    return handleResponse<{ message: string }>(response);
  },
};

// ==================== Pronunciation API ====================

export interface PronunciationTopic {
  id: number;
  name: string;
  word_count: number;
}

export interface PronunciationWord {
  word: string;
  ipa: string;
  meaning: string;
}

export interface PronunciationWordsResponse {
  topic: string;
  words: PronunciationWord[];
  total: number;
}

export interface PronunciationResult {
  score: number;
  feedback: string;
  transcript: string;
}

export interface PronunciationHistoryItem {
  id: number;
  word: string;
  topic: string | null;
  score: number;
  transcript: string;
  feedback: string;
  audio_file: string;
  created_at: string;
}

export const pronunciationApi = {
  // Get topics with word count
  getTopics: async (): Promise<PronunciationTopic[]> => {
    const response = await fetch(`${API_BASE_URL}/pronunciation/topics`, {
      method: "GET",
      headers: createHeaders(true),
    });
    return handleResponse<PronunciationTopic[]>(response);
  },

  // Get words from topic
  getWordsFromTopic: async (
    topicId: number
  ): Promise<PronunciationWordsResponse> => {
    const response = await fetch(
      `${API_BASE_URL}/pronunciation/words-from-topic/${topicId}`,
      {
        method: "GET",
        headers: createHeaders(true),
      }
    );
    return handleResponse<PronunciationWordsResponse>(response);
  },

  // Evaluate pronunciation
  evaluate: async (
    word: string,
    audioBlob: Blob,
    topicId?: number
  ): Promise<PronunciationResult> => {
    const formData = new FormData();
    formData.append("word", word);

    // Get correct file extension based on MIME type
    let filename = "recording.webm"; // Default
    if (audioBlob.type.includes("wav")) {
      filename = "recording.wav";
    } else if (audioBlob.type.includes("ogg")) {
      filename = "recording.ogg";
    } else if (audioBlob.type.includes("mp4")) {
      filename = "recording.mp4";
    } else if (audioBlob.type.includes("webm")) {
      filename = "recording.webm";
    }

    formData.append("file", audioBlob, filename);
    if (topicId) {
      formData.append("topic_id", topicId.toString());
    }

    console.log("📤 Uploading audio:", {
      filename: filename,
      mimeType: audioBlob.type,
      size: audioBlob.size,
      word: word,
    });

    const token = getAuthToken();
    const headers: HeadersInit = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    // Don't set Content-Type for FormData, browser will set it with boundary

    const response = await fetch(`${API_BASE_URL}/pronunciation/evaluate`, {
      method: "POST",
      headers: headers,
      body: formData,
    });
    return handleResponse<PronunciationResult>(response);
  },

  // Get history
  getHistory: async (topicId?: number): Promise<PronunciationHistoryItem[]> => {
    const url = topicId
      ? `${API_BASE_URL}/pronunciation/history?topic_id=${topicId}`
      : `${API_BASE_URL}/pronunciation/history`;

    const response = await fetch(url, {
      method: "GET",
      headers: createHeaders(true),
    });
    return handleResponse<PronunciationHistoryItem[]>(response);
  },

  // Get audio file URL
  getAudioUrl: (filename: string): string => {
    const token = getAuthToken();
    return `${API_BASE_URL}/pronunciation/audio/${filename}?token=${token}`;
  },
};

// ==================== Export all APIs ====================

export const api = {
  auth: authApi,
  dictionary: dictionaryApi,
  grammar: grammarApi,
  chat: chatApi,
  rag: ragApi,
  topics: topicsApi,
  pronunciation: pronunciationApi,
};

export default api;
