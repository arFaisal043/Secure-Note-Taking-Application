import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { getErrorMessage, getFieldErrors } from "@/api/axios";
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
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-bold mb-4">Login</h2>
      {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <input
            type="email"
            placeholder="Email"
            className={inputClassName(Boolean(fieldErrors.email))}
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
          />
          <FieldError message={fieldErrors.email} />
        </div>
        <div>
          <input
            type="password"
            placeholder="Password"
            className={inputClassName(Boolean(fieldErrors.password))}
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
          />
          <FieldError message={fieldErrors.password} />
        </div>
        <button
          disabled={isSubmitting}
          className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>
      <p className="text-sm mt-3">
        No account?{" "}
        <Link to="/register" className="text-indigo-600">
          Register
        </Link>
      </p>
      <DemoAccessButtons
        disabled={isSubmitting}
        onFillCredentials={(email, password) => {
          setForm({ email, password });
          setFieldErrors({});
        }}
        onError={setError}
      />
    </div>
  );
}
