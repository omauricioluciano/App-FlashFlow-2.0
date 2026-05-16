export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  category: string;
  owner?: string | null;
  created_at: string;
}

export interface FlashcardPayload {
  question: string;
  answer: string;
  category: string;
  owner?: string;
}

export interface UserProfile {
  name: string;
  email: string;
}
