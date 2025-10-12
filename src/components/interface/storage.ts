// backend/models
export interface User {
  id: string;
  email: string;
  fullName: string;
  role: "admin" | "user";
}

// backend/dto
export interface CreateUserDto {
  email: string;
  password: string;
  fullName: string;
}

// frontend/components/UserCard.tsx
export interface UserCardProps {
  user: User;
  onClick?: () => void;
}

// store/auth.ts
export interface AuthState {
  user: User | null;
  isLoading: boolean;
}
