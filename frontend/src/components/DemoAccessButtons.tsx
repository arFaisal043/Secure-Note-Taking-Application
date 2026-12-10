import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "@/api/axios";
import { useAuth } from "@/context/AuthContext";
import type { AuthResponse, Role } from "@/types";

interface DemoPreset {
  role: Role;
  label: string;
  email: string;
  password: string;
}

const DEMO_PRESETS: DemoPreset[] = [
  {
    role: "user",
    label: "Tester User",
    email: "tester.user@gmail.com",
    password: "TesterUser@123",
  },
  {
    role: "admin",
    label: "Tester Admin",
    email: "tester.admin@gmail.com",
    password: "TesterAdmin@123",
  },
];

interface DemoAccessButtonsProps {
  disabled?: boolean;
  onFillCredentials?: (email: string, password: string) => void;
  onError: (message: string) => void;
}

export default function DemoAccessButtons({
  disabled = false,
  onFillCredentials,
  onError,
}: DemoAccessButtonsProps) {
  const [loadingRole, setLoadingRole] = useState<Role | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleDemoLogin = async (preset: DemoPreset) => {
    onError("");
    onFillCredentials?.(preset.email, preset.password);
    setLoadingRole(preset.role);

    try {
      const { data } = await api.post<AuthResponse>("/auth/demo-login", {
        role: preset.role,
      });
      login(data.token, data.user);
      navigate("/notes");
    } catch (err) {
      onError(getErrorMessage(err, `Failed to sign in as ${preset.label}`));
    } finally {
      setLoadingRole(null);
    }
  };

  const isBusy = disabled || loadingRole !== null;

  return (
    <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-sm">
      <p className="font-label text-label-sm text-light-on-surface-variant uppercase text-center">
        Quick Demo Access (1-Click)
      </p>
      <div className="grid grid-cols-2 gap-gutter-sm">
        {DEMO_PRESETS.map((preset) => (
          <button
            key={preset.role}
            type="button"
            disabled={isBusy}
            onClick={() => handleDemoLogin(preset)}
            className={`py-2 px-3 rounded-lg font-label text-label-lg border transition-colors duration-state-change ease-state-change disabled:opacity-50 ${
              preset.role === "admin"
                ? "border-light-on-secondary-container/30 bg-light-secondary-container text-light-on-secondary-container hover:opacity-90"
                : "border-light-primary/30 bg-light-primary-container text-light-on-primary-container hover:opacity-90"
            }`}
          >
            {loadingRole === preset.role ? "Signing in..." : preset.label}
          </button>
        ))}
      </div>
      <div className="font-mono text-[11px] leading-4 text-light-on-surface-variant text-center space-y-0.5">
        <p>User: tester.user@gmail.com / TesterUser@123</p>
        <p>Admin: tester.admin@gmail.com / TesterAdmin@123</p>
      </div>
    </div>
  );
}
