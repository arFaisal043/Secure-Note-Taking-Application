export type Role = "user" | "admin";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  interests: string[];
}

export interface Note {
  _id: string;
  title: string;
  content: string;
  userId?: string | Pick<User, "_id" | "name" | "email">;
  createdAt?: string;
  updatedAt?: string;
}

export interface Post {
  _id: string;
  title?: string;
  content?: string;
  body?: string;
  author?: Pick<User, "_id" | "name" | "email">;
  userId?: string;
}

export interface InterestGroup {
  _id: string;
  totalUsers: number;
  users: { id: string; name: string; email: string }[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedNotes {
  notes: Note[];
  pagination: Pagination;
}

export interface PaginatedUsers {
  users: User[];
  pagination: Pagination;
}

export interface UserPostsResponse {
  data: {
    posts: Post[];
  };
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  interests: string[];
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AdminUserPayload {
  name: string;
  email: string;
  password?: string;
  role: Role;
  interests: string[];
}