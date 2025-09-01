export interface User {
  id: string;
  email: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  score: number;
  uploadCount: number;
}

export interface AuthResponse {
  user: User;
  access_token: string;
}

export interface MagicLinkRequest {
  email: string;
}
