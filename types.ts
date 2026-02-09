
export type Theme = 'light' | 'dark';

export interface Post {
  id: string;
  content: string;
  timestamp: number;
  aiFeedback?: string;
  isGeneratingAI?: boolean;
}

export interface UserProfile {
  name: string;
  handle: string;
  avatar: string;
  coverPhoto: string;
  customAppName: string;
  theme: Theme;
  flowers: number;
}

export interface AppState {
  posts: Post[];
  profile: UserProfile;
}
