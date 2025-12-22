export interface User {
  id: number; // Changed from string to number to match database INT
  name: string;
  email: string;
  password_hash?: string;
  role: "user" | "admin";
  level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  avatar?: string; // added avatar field for profile pictures
  created_at: string;
}

export interface LearningResource {
  id: string;
  title: string;
  category: string;
  level: string;
  cefrLevel: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  description: string;
  duration: number;
  type: "lesson" | "article" | "video";
  exercises?: Exercise[];
  created_at: string;
}

export interface Exercise {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface UserProgress {
  userId: string;
  wordsLearned: number;
  practicePoints: number;
  currentLevel: string;
  streakDays: number;
  totalMinutes: number;
  lastActivityDate: string;
  recentActivity: Array<{
    date: string;
    activity: string;
    points: number;
  }>;
}

export interface SavedWord {
  id: number;
  user_id: number;
  word_id: number;
  topic_id?: number;
  added_at: string;
}

export interface ChatHistory {
  id: number;
  user_id: number;
  message: string;
  ai_response: string;
  created_at: string;
}

export interface DictionaryWord {
  id: number;
  word: string;
  meaning_vi: string;
  pronunciation: string;
  part_of_speech: string;
  example: string;
  cefr_level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
  embedding_id: string;
}

export interface Topic {
  id: number;
  user_id?: number; // Added user_id to track which user owns the topic
  name: string;
  description: string;
  icon?: string;
  created_at: string; // Added created_at timestamp
}

export interface PronunciationPractice {
  id: number;
  user_id: number;
  word: string;
  audio_url: string; // Changed from recorded_audio to match database
  feedback: string; // Keeping feedback as in database
  created_at: string;
}

export interface GrammarCheck {
  id: number;
  user_id: number;
  input_text: string;
  corrected_text: string;
  explanation: string;
  created_at: string;
}

export interface Document {
  id: number;
  title: string;
  content: string;
  embedding_id: string;
  created_at: string;
}

// Storage keys
const STORAGE_KEYS = {
  USERS: "language_learning_users",
  RESOURCES: "language_learning_resources",
  PROGRESS: "language_learning_progress",
  SAVED_WORDS: "language_learning_saved_words",
  CHAT_HISTORY: "language_learning_chat_history",
  DICTIONARY: "language_learning_dictionary",
  TOPICS: "language_learning_topics",
  PRONUNCIATION: "language_learning_pronunciation",
  GRAMMAR_CHECKS: "language_learning_grammar_checks",
  DOCUMENTS: "language_learning_documents",
  CURRENT_USER: "language_learning_current_user",
};

const initializeStorage = () => {
  if (typeof window === "undefined") return;

  // Initialize users
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    const defaultUsers: User[] = [
      {
        id: 1, // Changed to number
        name: "Học viên Demo",
        email: "user@example.com",
        role: "user",
        level: "B1",
        avatar: "https://example.com/default-avatar.png", // Added avatar field
        created_at: new Date().toISOString(),
      },
      {
        id: 2, // Changed to number
        name: "Quản trị viên",
        email: "admin@example.com",
        role: "admin",
        level: "C2",
        avatar: "https://example.com/admin-avatar.png", // Added avatar field
        created_at: new Date().toISOString(),
      },
    ];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
  }

  // Initialize resources
  if (!localStorage.getItem(STORAGE_KEYS.RESOURCES)) {
    const defaultResources: LearningResource[] = [
      {
        id: "1",
        title: "Present Simple Tense",
        category: "Grammar",
        level: "beginner",
        cefrLevel: "A1",
        description: "Học cách sử dụng thì hiện tại đơn trong tiếng Anh",
        duration: 15,
        type: "lesson",
        exercises: [
          {
            id: "1",
            question: "She ___ to school every day.",
            options: ["go", "goes", "going", "gone"],
            correctAnswer: 1,
            explanation: "Với chủ ngữ số ít (she), động từ thêm 's' hoặc 'es'",
          },
          {
            id: "2",
            question: "They ___ English on Mondays.",
            options: ["study", "studies", "studying", "studied"],
            correctAnswer: 0,
            explanation: "Với chủ ngữ số nhiều (they), động từ giữ nguyên",
          },
        ],
        created_at: new Date().toISOString(),
      },
      {
        id: "2",
        title: "Common Phrasal Verbs",
        category: "Vocabulary",
        level: "intermediate",
        cefrLevel: "B1",
        description: "Các phrasal verbs thường gặp trong giao tiếp hàng ngày",
        duration: 20,
        type: "lesson",
        exercises: [
          {
            id: "1",
            question: "I need to ___ this word in the dictionary.",
            options: ["look up", "look after", "look for", "look into"],
            correctAnswer: 0,
            explanation: "'Look up' nghĩa là tra cứu thông tin",
          },
        ],
        created_at: new Date().toISOString(),
      },
      {
        id: "3",
        title: "Business English Conversation",
        category: "Speaking",
        level: "advanced",
        cefrLevel: "C1",
        description: "Tiếng Anh trong môi trường kinh doanh",
        duration: 30,
        type: "article",
        created_at: new Date().toISOString(),
      },
      {
        id: "4",
        title: "English Pronunciation Guide",
        category: "Pronunciation",
        level: "beginner",
        cefrLevel: "A2",
        description: "Hướng dẫn phát âm chuẩn cho người mới bắt đầu",
        duration: 25,
        type: "video",
        created_at: new Date().toISOString(),
      },
      {
        id: "5",
        title: "Past Continuous Tense",
        category: "Grammar",
        level: "intermediate",
        cefrLevel: "B1",
        description: "Cách sử dụng thì quá khứ tiếp diễn",
        duration: 18,
        type: "lesson",
        exercises: [
          {
            id: "1",
            question: "I ___ TV when she called.",
            options: ["watch", "was watching", "watched", "am watching"],
            correctAnswer: 1,
            explanation: "Past Continuous: was/were + V-ing",
          },
        ],
        created_at: new Date().toISOString(),
      },
      {
        id: "6",
        title: "Advanced Writing Techniques",
        category: "Writing",
        level: "advanced",
        cefrLevel: "C2",
        description: "Kỹ thuật viết nâng cao cho IELTS và học thuật",
        duration: 40,
        type: "article",
        created_at: new Date().toISOString(),
      },
    ];
    localStorage.setItem(
      STORAGE_KEYS.RESOURCES,
      JSON.stringify(defaultResources)
    );
  }

  // Initialize progress for default user
  if (!localStorage.getItem(STORAGE_KEYS.PROGRESS)) {
    const defaultProgress: Record<string, UserProgress> = {
      user1: {
        userId: "user1",
        wordsLearned: 245,
        practicePoints: 1250,
        currentLevel: "intermediate",
        streakDays: 12,
        totalMinutes: 450,
        lastActivityDate: new Date().toISOString(),
        recentActivity: [
          {
            date: new Date().toLocaleDateString("vi-VN"),
            activity: "Learned 5 new words",
            points: 50,
          },
          {
            date: new Date(Date.now() - 86400000).toLocaleDateString("vi-VN"),
            activity: "Completed grammar lesson",
            points: 100,
          },
          {
            date: new Date(Date.now() - 172800000).toLocaleDateString("vi-VN"),
            activity: "Chat practice 30 minutes",
            points: 75,
          },
        ],
      },
    };
    localStorage.setItem(
      STORAGE_KEYS.PROGRESS,
      JSON.stringify(defaultProgress)
    );
  }

  // Initialize dictionary
  if (!localStorage.getItem(STORAGE_KEYS.DICTIONARY)) {
    const defaultDictionary: DictionaryWord[] = [
      {
        id: 1,
        word: "hello",
        meaning_vi: "xin chào",
        pronunciation: "/həˈloʊ/",
        part_of_speech: "interjection",
        example: "Hello! How are you?",
        cefr_level: "A1",
        embedding_id: "embed_001",
      },
      {
        id: 2,
        word: "beautiful",
        meaning_vi: "đẹp",
        pronunciation: "/ˈbjuːtɪfəl/",
        part_of_speech: "adjective",
        example: "She is a beautiful person.",
        cefr_level: "A2",
        embedding_id: "embed_002",
      },
    ];
    localStorage.setItem(
      STORAGE_KEYS.DICTIONARY,
      JSON.stringify(defaultDictionary)
    );
  }

  // Initialize topics
  if (!localStorage.getItem(STORAGE_KEYS.TOPICS)) {
    const defaultTopics: Topic[] = [
      {
        id: 1,
        user_id: 1, // Added user_id field
        name: "Animals",
        description: "Từ vựng về động vật",
        icon: "🐾", // Added icon field
        created_at: new Date().toISOString(), // Added created_at field
      },
      {
        id: 2,
        user_id: 1, // Added user_id field
        name: "Food",
        description: "Từ vựng về đồ ăn",
        icon: "🍔", // Added icon field
        created_at: new Date().toISOString(), // Added created_at field
      },
      {
        id: 3,
        user_id: 1, // Added user_id field
        name: "Business",
        description: "Từ vựng kinh doanh",
        icon: "💼", // Added icon field
        created_at: new Date().toISOString(), // Added created_at field
      },
    ];
    localStorage.setItem(STORAGE_KEYS.TOPICS, JSON.stringify(defaultTopics));
  }

  // Initialize chat history
  if (!localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY)) {
    localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify([]));
  }

  // Initialize saved words
  if (!localStorage.getItem(STORAGE_KEYS.SAVED_WORDS)) {
    localStorage.setItem(STORAGE_KEYS.SAVED_WORDS, JSON.stringify([]));
  }

  // Initialize pronunciation practice
  if (!localStorage.getItem(STORAGE_KEYS.PRONUNCIATION)) {
    localStorage.setItem(STORAGE_KEYS.PRONUNCIATION, JSON.stringify([]));
  }

  // Initialize grammar checks
  if (!localStorage.getItem(STORAGE_KEYS.GRAMMAR_CHECKS)) {
    localStorage.setItem(STORAGE_KEYS.GRAMMAR_CHECKS, JSON.stringify([]));
  }

  // Initialize documents
  if (!localStorage.getItem(STORAGE_KEYS.DOCUMENTS)) {
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify([]));
  }
};

// User management
export const getCurrentUser = (): User | null => {
  if (typeof window === "undefined") return null;
  const userStr = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  if (!userStr) return null;

  try {
    const user = JSON.parse(userStr);
    // Validate user object has required fields
    if (!user || typeof user !== "object" || !user.role) {
      console.warn("Invalid user data in localStorage, clearing...");
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      return null;
    }
    return user;
  } catch (error) {
    console.error("Error parsing user data:", error);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    return null;
  }
};

export const setCurrentUser = (user: User | null) => {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};

export const getAllUsers = (): User[] => {
  if (typeof window === "undefined") return [];
  initializeStorage();
  const usersStr = localStorage.getItem(STORAGE_KEYS.USERS);
  return usersStr ? JSON.parse(usersStr) : [];
};

export const deleteUser = (userId: number) => {
  // Changed from string to number
  if (typeof window === "undefined") return;
  const users = getAllUsers();
  const filtered = users.filter((u) => u.id !== userId);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(filtered));
};

export const updateUser = (userId: number, updates: Partial<User>) => {
  // Changed from string to number
  if (typeof window === "undefined") return;
  const users = getAllUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index !== -1) {
    users[index] = { ...users[index], ...updates };
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }
};

// Learning resources management
export const getAllResources = (): LearningResource[] => {
  if (typeof window === "undefined") return [];
  initializeStorage();
  const resourcesStr = localStorage.getItem(STORAGE_KEYS.RESOURCES);
  return resourcesStr ? JSON.parse(resourcesStr) : [];
};

export const addResource = (
  resource: Omit<LearningResource, "id" | "created_at">
) => {
  if (typeof window === "undefined") return;
  const resources = getAllResources();
  const newResource: LearningResource = {
    ...resource,
    id: Date.now().toString(),
    created_at: new Date().toISOString(),
  };
  resources.push(newResource);
  localStorage.setItem(STORAGE_KEYS.RESOURCES, JSON.stringify(resources));
};

export const updateResource = (
  id: string,
  updates: Partial<LearningResource>
) => {
  if (typeof window === "undefined") return;
  const resources = getAllResources();
  const index = resources.findIndex((r) => r.id === id);
  if (index !== -1) {
    resources[index] = { ...resources[index], ...updates };
    localStorage.setItem(STORAGE_KEYS.RESOURCES, JSON.stringify(resources));
  }
};

export const deleteResource = (id: string) => {
  if (typeof window === "undefined") return;
  const resources = getAllResources();
  const filtered = resources.filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.RESOURCES, JSON.stringify(filtered));
};

// User progress management
export const getUserProgress = (userId: number): UserProgress => {
  // Changed parameter to number for consistency
  if (typeof window === "undefined")
    return {
      userId: userId.toString(),
      wordsLearned: 0,
      practicePoints: 0,
      currentLevel: "beginner",
      streakDays: 0,
      totalMinutes: 0,
      lastActivityDate: new Date().toISOString(),
      recentActivity: [],
    };
  initializeStorage();
  const progressStr = localStorage.getItem(STORAGE_KEYS.PROGRESS);
  const allProgress: Record<string, UserProgress> = progressStr
    ? JSON.parse(progressStr)
    : {};
  return (
    allProgress[userId.toString()] || {
      userId: userId.toString(),
      wordsLearned: 0,
      practicePoints: 0,
      currentLevel: "beginner",
      streakDays: 0,
      totalMinutes: 0,
      lastActivityDate: new Date().toISOString(),
      recentActivity: [],
    }
  );
};

export const updateUserProgress = (
  userId: number,
  updates: Partial<UserProgress>
) => {
  // Changed parameter to number
  if (typeof window === "undefined") return;
  const progressStr = localStorage.getItem(STORAGE_KEYS.PROGRESS);
  const allProgress: Record<string, UserProgress> = progressStr
    ? JSON.parse(progressStr)
    : {};
  allProgress[userId.toString()] = { ...getUserProgress(userId), ...updates };
  localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(allProgress));
};

export const addActivity = (
  userId: number,
  activity: string,
  points: number
) => {
  // Changed parameter to number
  if (typeof window === "undefined") return;
  const progress = getUserProgress(userId);
  const newActivity = {
    date: new Date().toLocaleDateString("vi-VN"),
    activity,
    points,
  };
  progress.recentActivity = [
    newActivity,
    ...progress.recentActivity.slice(0, 9),
  ];
  progress.practicePoints += points;
  progress.lastActivityDate = new Date().toISOString();
  updateUserProgress(userId, progress);
};

// Saved words management
export const getUserSavedWords = (userId: number): SavedWord[] => {
  if (typeof window === "undefined") return [];
  initializeStorage();
  const wordsStr = localStorage.getItem(STORAGE_KEYS.SAVED_WORDS);
  const allWords: SavedWord[] = wordsStr ? JSON.parse(wordsStr) : [];
  return allWords.filter((w) => w.user_id === userId);
};

export const addSavedWord = (word: Omit<SavedWord, "id" | "added_at">) => {
  if (typeof window === "undefined") return;
  const wordsStr = localStorage.getItem(STORAGE_KEYS.SAVED_WORDS);
  const allWords: SavedWord[] = wordsStr ? JSON.parse(wordsStr) : [];
  const newWord: SavedWord = {
    ...word,
    id: allWords.length > 0 ? Math.max(...allWords.map((w) => w.id)) + 1 : 1,
    added_at: new Date().toISOString(),
  };
  allWords.push(newWord);
  localStorage.setItem(STORAGE_KEYS.SAVED_WORDS, JSON.stringify(allWords));
};

export const saveWord = (userId: number, wordId: number, topicId?: number) => {
  addSavedWord({
    user_id: userId,
    word_id: wordId,
    topic_id: topicId,
  });
};

export const removeSavedWord = (id: number) => {
  if (typeof window === "undefined") return;
  const wordsStr = localStorage.getItem(STORAGE_KEYS.SAVED_WORDS);
  const allWords: SavedWord[] = wordsStr ? JSON.parse(wordsStr) : [];
  const filtered = allWords.filter((w) => w.id !== id);
  localStorage.setItem(STORAGE_KEYS.SAVED_WORDS, JSON.stringify(filtered));
};

export const getAllDictionaryWords = (): DictionaryWord[] => {
  if (typeof window === "undefined") return [];
  initializeStorage();
  const wordsStr = localStorage.getItem(STORAGE_KEYS.DICTIONARY);
  return wordsStr ? JSON.parse(wordsStr) : [];
};

export const addDictionaryWord = (word: Omit<DictionaryWord, "id">) => {
  if (typeof window === "undefined") return;
  const words = getAllDictionaryWords();
  const newWord: DictionaryWord = {
    ...word,
    id: words.length > 0 ? Math.max(...words.map((w) => w.id)) + 1 : 1,
  };
  words.push(newWord);
  localStorage.setItem(STORAGE_KEYS.DICTIONARY, JSON.stringify(words));
};

export const updateDictionaryWord = (
  id: number,
  updates: Partial<DictionaryWord>
) => {
  if (typeof window === "undefined") return;
  const words = getAllDictionaryWords();
  const index = words.findIndex((w) => w.id === id);
  if (index !== -1) {
    words[index] = { ...words[index], ...updates };
    localStorage.setItem(STORAGE_KEYS.DICTIONARY, JSON.stringify(words));
  }
};

export const deleteDictionaryWord = (id: number) => {
  if (typeof window === "undefined") return;
  const words = getAllDictionaryWords();
  const filtered = words.filter((w) => w.id !== id);
  localStorage.setItem(STORAGE_KEYS.DICTIONARY, JSON.stringify(filtered));
};

export const getAllTopics = (): Topic[] => {
  if (typeof window === "undefined") return [];
  initializeStorage();
  const topicsStr = localStorage.getItem(STORAGE_KEYS.TOPICS);
  return topicsStr ? JSON.parse(topicsStr) : [];
};

export const getUserTopics = (userId: number): Topic[] => {
  if (typeof window === "undefined") return [];
  initializeStorage();
  const topicsStr = localStorage.getItem(STORAGE_KEYS.TOPICS);
  const allTopics: Topic[] = topicsStr ? JSON.parse(topicsStr) : [];
  return allTopics.filter((t) => t.user_id === userId);
};

export const createTopic = (topic: Omit<Topic, "id" | "created_at">) => {
  if (typeof window === "undefined") return;
  const topicsStr = localStorage.getItem(STORAGE_KEYS.TOPICS);
  const allTopics: Topic[] = topicsStr ? JSON.parse(topicsStr) : [];
  const newTopic: Topic = {
    ...topic,
    id: allTopics.length > 0 ? Math.max(...allTopics.map((t) => t.id)) + 1 : 1,
    created_at: new Date().toISOString(),
  };
  allTopics.push(newTopic);
  localStorage.setItem(STORAGE_KEYS.TOPICS, JSON.stringify(allTopics));
};

export const addTopic = createTopic;

export const updateTopic = (id: number, updates: Partial<Topic>) => {
  if (typeof window === "undefined") return;
  const topicsStr = localStorage.getItem(STORAGE_KEYS.TOPICS);
  const allTopics: Topic[] = topicsStr ? JSON.parse(topicsStr) : [];
  const index = allTopics.findIndex((t) => t.id === id);
  if (index !== -1) {
    allTopics[index] = { ...allTopics[index], ...updates };
    localStorage.setItem(STORAGE_KEYS.TOPICS, JSON.stringify(allTopics));
  }
};

export const deleteTopic = (id: number) => {
  if (typeof window === "undefined") return;
  const topics = getAllTopics();
  const filtered = topics.filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEYS.TOPICS, JSON.stringify(filtered));
};

export const getAllDocuments = (): Document[] => {
  if (typeof window === "undefined") return [];
  initializeStorage();
  const docsStr = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
  return docsStr ? JSON.parse(docsStr) : [];
};

export const addDocument = (doc: Omit<Document, "id" | "created_at">) => {
  if (typeof window === "undefined") return;
  const docs = getAllDocuments();
  const newDoc: Document = {
    ...doc,
    id: docs.length > 0 ? Math.max(...docs.map((d) => d.id)) + 1 : 1,
    created_at: new Date().toISOString(),
  };
  docs.push(newDoc);
  localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(docs));
};

export const deleteDocument = (id: number) => {
  if (typeof window === "undefined") return;
  const docs = getAllDocuments();
  const filtered = docs.filter((d) => d.id !== id);
  localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(filtered));
};

export const getUserChatHistory = (userId: number): ChatHistory[] => {
  if (typeof window === "undefined") return [];
  initializeStorage();
  const historyStr = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
  const allHistory: ChatHistory[] = historyStr ? JSON.parse(historyStr) : [];
  return allHistory.filter((h) => h.user_id === userId);
};

export const addChatMessage = (
  chat: Omit<ChatHistory, "id" | "created_at">
) => {
  if (typeof window === "undefined") return;
  const historyStr = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
  const allHistory: ChatHistory[] = historyStr ? JSON.parse(historyStr) : [];
  const newChat: ChatHistory = {
    ...chat,
    id:
      allHistory.length > 0 ? Math.max(...allHistory.map((h) => h.id)) + 1 : 1,
    created_at: new Date().toISOString(),
  };
  allHistory.push(newChat);
  localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(allHistory));
};

export const getUserGrammarChecks = (userId: number): GrammarCheck[] => {
  if (typeof window === "undefined") return [];
  initializeStorage();
  const checksStr = localStorage.getItem(STORAGE_KEYS.GRAMMAR_CHECKS);
  const allChecks: GrammarCheck[] = checksStr ? JSON.parse(checksStr) : [];
  return allChecks.filter((c) => c.user_id === userId);
};

export const addGrammarCheck = (
  check: Omit<GrammarCheck, "id" | "created_at">
) => {
  if (typeof window === "undefined") return;
  const checksStr = localStorage.getItem(STORAGE_KEYS.GRAMMAR_CHECKS);
  const allChecks: GrammarCheck[] = checksStr ? JSON.parse(checksStr) : [];
  const newCheck: GrammarCheck = {
    ...check,
    id: allChecks.length > 0 ? Math.max(...allChecks.map((c) => c.id)) + 1 : 1,
    created_at: new Date().toISOString(),
  };
  allChecks.push(newCheck);
  localStorage.setItem(STORAGE_KEYS.GRAMMAR_CHECKS, JSON.stringify(allChecks));
};

export const getUserPronunciation = (
  userId: number
): PronunciationPractice[] => {
  if (typeof window === "undefined") return [];
  initializeStorage();
  const practiceStr = localStorage.getItem(STORAGE_KEYS.PRONUNCIATION);
  const allPractice: PronunciationPractice[] = practiceStr
    ? JSON.parse(practiceStr)
    : [];
  return allPractice.filter((p) => p.user_id === userId);
};

export const addPronunciationPractice = (
  practice: Omit<PronunciationPractice, "id" | "created_at">
) => {
  if (typeof window === "undefined") return;
  const practiceStr = localStorage.getItem(STORAGE_KEYS.PRONUNCIATION);
  const allPractice: PronunciationPractice[] = practiceStr
    ? JSON.parse(practiceStr)
    : [];
  const newPractice: PronunciationPractice = {
    ...practice,
    id:
      allPractice.length > 0
        ? Math.max(...allPractice.map((p) => p.id)) + 1
        : 1,
    created_at: new Date().toISOString(),
  };
  allPractice.push(newPractice);
  localStorage.setItem(STORAGE_KEYS.PRONUNCIATION, JSON.stringify(allPractice));
};

export const getUserStatistics = (userId: number) => {
  const savedWords = getUserSavedWords(userId);
  const pronunciation = getUserPronunciation(userId);
  const grammarChecks = getUserGrammarChecks(userId);
  const chatHistory = getUserChatHistory(userId);

  let avgPronunciationScore = 0;
  if (pronunciation.length > 0) {
    const scores = pronunciation.map((p) => {
      const match = p.feedback.match(/(\d+(\.\d+)?)\s*\/\s*10/);
      return match ? Number.parseFloat(match[1]) : 0;
    });
    avgPronunciationScore =
      scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }

  return {
    totalSavedWords: savedWords.length,
    totalPronunciationPractice: pronunciation.length,
    totalGrammarChecks: grammarChecks.length,
    totalChats: chatHistory.length,
    avgPronunciationScore: Math.round(avgPronunciationScore * 10) / 10,
  };
};

export const getChatHistory = (): ChatHistory[] => {
  if (typeof window === "undefined") return [];
  initializeStorage();
  const historyStr = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
  return historyStr ? JSON.parse(historyStr) : [];
};

export const getUsers = getAllUsers;

export const addUser = (user: Omit<User, "id" | "created_at">) => {
  if (typeof window === "undefined") return null;
  const users = getAllUsers();
  const newUser: User = {
    ...user,
    id: users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1,
    created_at: new Date().toISOString(),
  };
  users.push(newUser);
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  return newUser;
};

// Initialize on import
if (typeof window !== "undefined") {
  initializeStorage();
}
