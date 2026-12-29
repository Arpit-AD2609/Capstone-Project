export interface InterviewBookmark {
  id: string;
  company: string;
  role?: string;
  round?: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:MM (24h)
  location?: string;
  note?: string;
}

export interface BookmarkInput {
  company: string;
  role?: string;
  round?: string;
  date: string;
  time?: string;
  location?: string;
  note?: string;
}
