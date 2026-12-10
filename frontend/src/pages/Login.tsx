import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { getErrorMessage, getFieldErrors } from "@/api/axios";
import AuthShell from "@/components/AuthShell";
import DemoAccessButtons from "@/components/DemoAccessButtons";
import { FieldError } from "@/components/FieldError";
import { useAuth } from "@/context/AuthContext";
import type { AuthResponse, LoginPayload } from "@/types";
import {
  inputClassName,
  loginSchema,
  validateForm,
  type FieldErrors,
} from "@/validations/schemas";

export default function Login() {
  const [form, setForm] = useState<LoginPayload>({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const updateField = (field: keyof LoginPayload, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const validation = validateForm(loginSchema, form);
    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const { data } = await api.post<AuthResponse>("/auth/login", validation.data);
      login(data.token, data.user);
      navigate("/notes");
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err, "Login failed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome Back"
      subtitle="Sign in to access your SecureNotes workspace"
      error={error}
      footer={
        <Link
          to="/register"
          className="font-body text-body-md text-light-primary hover:underline rounded-sm px-1"
        >
          Don&apos;t have an account? Register
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-lg text-light-on-surface">
            Email
          </span>
          <input
            type="email"
            placeholder="alex.chen@gmail.com"
            className={inputClassName(Boolean(fieldErrors.email))}
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
          />
          <FieldError message={fieldErrors.email} />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-lg text-light-on-surface">
            Password
          </span>
          <input
            type="password"
            placeholder="••••••••••••"
            className={inputClassName(Boolean(fieldErrors.password))}
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
          />
          <FieldError message={fieldErrors.password} />
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-opacity duration-state-change ease-state-change disabled:opacity-50"
        >
          {isSubmitting ? "Signing in..." : "Login"}
        </button>
      </form>

      <DemoAccessButtons
        disabled={isSubmitting}
        onFillCredentials={(email, password) => {
          setForm({ email, password });
          setFieldErrors({});
        }}
        onError={setError}
      />
    </AuthShell>
  );
}
