import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { getErrorMessage, getFieldErrors } from "@/api/axios";
import AuthShell from "@/components/AuthShell";
import DemoAccessButtons from "@/components/DemoAccessButtons";
import { FieldError } from "@/components/FieldError";
import { useAuth } from "@/context/AuthContext";
import type { AuthResponse } from "@/types";
import {
  inputClassName,
  registerSchema,
  validateForm,
  type FieldErrors,
} from "@/validations/schemas";

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  interests: string;
}

export default function Register() {
  const [form, setForm] = useState<RegisterForm>({
    name: "",
    email: "",
    password: "",
    interests: "",
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const updateField = (field: keyof RegisterForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const validation = validateForm(registerSchema, form);
    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const { data } = await api.post<AuthResponse>(
        "/auth/register",
        validation.data
      );
      login(data.token, data.user);
      navigate("/notes");
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err, "Registration failed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create Account"
      subtitle="Register for REST API-powered encrypted notes"
      error={error}
      footer={
        <Link
          to="/login"
          className="font-body text-body-md text-light-primary hover:underline rounded-sm px-1"
        >
          Already have an account? Login
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-lg text-light-on-surface">
            Name
          </span>
          <input
            placeholder="Alex Chen"
            className={inputClassName(Boolean(fieldErrors.name))}
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
          />
          <FieldError message={fieldErrors.name} />
        </label>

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
          <span className="font-label text-label-sm text-light-on-surface-variant">
            8–64 chars with uppercase, lowercase, number, and symbol
          </span>
          <FieldError message={fieldErrors.password} />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-lg text-light-on-surface">
            Interests
          </span>
          <input
            placeholder="chess, reading"
            className={inputClassName(Boolean(fieldErrors.interests))}
            value={form.interests}
            onChange={(e) => updateField("interests", e.target.value)}
            aria-invalid={Boolean(fieldErrors.interests)}
          />
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Comma-separated topics (e.g., chess, reading)
          </span>
          <FieldError message={fieldErrors.interests} />
        </label>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-opacity duration-state-change ease-state-change disabled:opacity-50"
        >
          {isSubmitting ? "Creating account..." : "Register"}
        </button>
      </form>

      <DemoAccessButtons disabled={isSubmitting} onError={setError} />
    </AuthShell>
  );
}
