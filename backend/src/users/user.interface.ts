export interface UserProfile {
  id: string;
  email: string;
  role: string;
  score: number;
  uploadCount: number;
  isBanned: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface LeaderboardEntry {
  id: string;
  email: string;
  score: number;
  uploadCount: number;
}