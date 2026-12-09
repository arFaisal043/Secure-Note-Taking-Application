import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (
      err.response?.status === 401 &&
      window.location.pathname !== "/login"
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;

interface ApiValidationError {
  field?: string;
  message?: string;
}

interface ApiErrorBody {
  message?: string;
  errors?: ApiValidationError[];
}

export function getFieldErrors(err: unknown): Record<string, string> {
  if (!axios.isAxiosError(err)) return {};
  const data = err.response?.data as ApiErrorBody | undefined;
  const fieldErrors: Record<string, string> = {};
  for (const issue of data?.errors ?? []) {
    if (issue.field && issue.message && !fieldErrors[issue.field]) {
      fieldErrors[issue.field] = issue.message;
    }
  }
  return fieldErrors;
}

export function getErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as ApiErrorBody | undefined;
    const firstIssue = data?.errors?.find((issue) => issue.message)?.message;
    return firstIssue ?? data?.message ?? fallback;
  }
  return fallback;
}