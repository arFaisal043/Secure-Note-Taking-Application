import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { getErrorMessage, getFieldErrors } from "@/api/axios";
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
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-bold mb-4">Register</h2>
      {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <input
            placeholder="Name"
            className={inputClassName(Boolean(fieldErrors.name))}
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
          />
          <FieldError message={fieldErrors.name} />
        </div>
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
            placeholder="Password (8+ chars, upper, lower, number, symbol)"
            className={inputClassName(Boolean(fieldErrors.password))}
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
          />
          <FieldError message={fieldErrors.password} />
        </div>
        <div>
          <input
            placeholder="Interests (comma separated, max 10)"
            className={inputClassName(Boolean(fieldErrors.interests))}
            value={form.interests}
            onChange={(e) => updateField("interests", e.target.value)}
            aria-invalid={Boolean(fieldErrors.interests)}
          />
          <FieldError message={fieldErrors.interests} />
        </div>
        <button
          disabled={isSubmitting}
          className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSubmitting ? "Registering..." : "Register"}
        </button>
      </form>
      <p className="text-sm mt-3">
        Have an account?{" "}
        <Link to="/login" className="text-indigo-600">
          Login
        </Link>
      </p>
      <DemoAccessButtons disabled={isSubmitting} onError={setError} />
    </div>
  );
}
