export const mockLearningResources = [
  {
    id: "1",
    title: "Present Simple Tense",
    category: "grammar",
    level: "beginner",
    description: "Học cách sử dụng thì hiện tại đơn trong tiếng Anh",
    duration: 15,
  },
  {
    id: "2",
    title: "Common Phrasal Verbs",
    category: "vocabulary",
    level: "intermediate",
    description: "Các phrasal verbs thường gặp trong giao tiếp hàng ngày",
    duration: 20,
  },
  {
    id: "3",
    title: "Business English",
    category: "conversation",
    level: "advanced",
    description: "Tiếng Anh trong môi trường kinh doanh",
    duration: 30,
  },
  {
    id: "4",
    title: "Pronunciation Guide",
    category: "pronunciation",
    level: "beginner",
    description: "Hướng dẫn phát âm chuẩn cho người mới bắt đầu",
    duration: 25,
  },
]

export const mockChatHistory = [
  {
    id: "1",
    userId: "user1",
    title: "Luyện hội thoại buổi sáng",
    messages: [
      { role: "user", content: "Hello, how are you?" },
      { role: "assistant", content: "I'm doing great, thank you for asking! How about you?" },
    ],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
]

export const mockUserProgress = {
  wordsLearned: 245,
  practicePoints: 1250,
  currentLevel: "intermediate",
  streakDays: 12,
  totalMinutes: 450,
  recentActivity: [
    { date: "2025-01-20", activity: "Learned 5 new words", points: 50 },
    { date: "2025-01-19", activity: "Completed grammar lesson", points: 100 },
    { date: "2025-01-18", activity: "Chat practice 30 minutes", points: 75 },
  ],
}

export const mockUsers = [
  {
    id: "user1",
    email: "user@test.com",
    password: "123456",
    name: "Test User",
    role: "user",
    createdAt: "2025-01-01T00:00:00.000Z",
    level: "intermediate",
    wordsLearned: 245,
    practicePoints: 1250,
    avatar: null,
  },
  {
    id: "admin1",
    email: "admin@test.com",
    password: "admin123",
    name: "Admin User",
    role: "admin",
    createdAt: "2025-01-01T00:00:00.000Z",
    level: "advanced",
    wordsLearned: 500,
    practicePoints: 2500,
    avatar: null,
  },
]

export const mockAiFeatures: Record<
  string,
  {
    aiExplanation: string
    expandedExamples: string[]
    antonyms: string[]
    collocations: string[]
  }
> = {
  beautiful: {
    aiExplanation:
      "Từ 'beautiful' là một từ phổ biến trong tiếng Anh, thường được sử dụng để mô tả sự hấp dẫn về mặt thẩm mỹ. Trong giao tiếp hàng ngày, từ này có thể áp dụng cho con người, phong cảnh, hoặc các vật thể. Sắc thái của từ này mang tính tích cực và thường tạo cảm giác dễ chịu cho người nghe. Lưu ý: Tránh lạm dụng từ này trong văn viết học thuật, nên dùng các từ chính xác hơn như 'aesthetically pleasing' hoặc 'attractive' tùy ngữ cảnh.",
    expandedExamples: [
      "The beautiful garden was filled with colorful flowers.",
      "She wore a beautiful dress to the party.",
      "What a beautiful painting! The artist is very talented.",
    ],
    antonyms: ["ugly", "unattractive", "plain"],
    collocations: [
      "beautiful view",
      "beautiful sunset",
      "beautiful landscape",
      "beautiful architecture",
      "absolutely beautiful",
    ],
  },
  important: {
    aiExplanation:
      "Từ 'important' là từ quan trọng trong tiếng Anh để diễn tả mức độ ưu tiên hoặc giá trị của một sự vật, sự việc. Từ này có thể dùng trong nhiều ngữ cảnh từ công việc, học tập đến cuộc sống cá nhân. Khi sử dụng, cần lưu ý phân biệt với các từ đồng nghĩa như 'crucial' (quan trọng sống còn), 'significant' (có ý nghĩa lớn), 'essential' (thiết yếu). Trong giao tiếp chuyên nghiệp, từ này được sử dụng phổ biến để nhấn mạnh tầm quan trọng của công việc hoặc quyết định.",
    expandedExamples: [
      "It's important to finish this project on time.",
      "Education is important for personal development.",
      "The meeting discussed several important issues.",
    ],
    antonyms: ["unimportant", "trivial", "insignificant"],
    collocations: ["important decision", "important role", "important meeting", "very important", "most important"],
  },
  happy: {
    aiExplanation:
      "Từ 'happy' là một trong những từ cơ bản và phổ biến nhất để diễn tả cảm xúc tích cực trong tiếng Anh. Từ này có thể dùng trong cả văn nói và văn viết, phù hợp với mọi ngữ cảnh từ trang trọng đến thân mật. Lưu ý: 'Happy' thường mô tả trạng thái cảm xúc tạm thời, khác với 'content' (hài lòng lâu dài) hay 'joyful' (vui mừng mạnh mẽ). Trong tiếng Anh Mỹ, 'happy' cũng thường được dùng trong các cụm từ chúc mừng như 'Happy Birthday', 'Happy New Year'.",
    expandedExamples: [
      "I'm so happy to see you again after all these years.",
      "The children were happy playing in the park.",
      "She felt happy and content with her life choices.",
    ],
    antonyms: ["sad", "unhappy", "miserable"],
    collocations: ["happy birthday", "happy family", "happy ending", "feel happy", "make someone happy"],
  },
}
