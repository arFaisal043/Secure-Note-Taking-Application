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
    email: "tester.user@securenotes.app",
    password: "TesterUser@123",
  },
  {
    role: "admin",
    label: "Tester Admin",
    email: "tester.admin@securenotes.app",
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
    <div className="mt-5 pt-4 border-t border-gray-200">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 text-center">
        Quick Demo Access (1-Click)
      </p>
      <div className="grid grid-cols-2 gap-2">
        {DEMO_PRESETS.map((preset) => (
          <button
            key={preset.role}
            type="button"
            disabled={isBusy}
            onClick={() => handleDemoLogin(preset)}
            className={`py-2 px-3 rounded text-sm font-medium border transition disabled:opacity-50 ${
              preset.role === "admin"
                ? "border-purple-600 text-purple-700 bg-purple-50 hover:bg-purple-100"
                : "border-indigo-600 text-indigo-700 bg-indigo-50 hover:bg-indigo-100"
            }`}
          >
            {loadingRole === preset.role ? "Signing in..." : preset.label}
          </button>
        ))}
      </div>
      <div className="mt-2 text-[11px] text-gray-500 space-y-0.5 text-center">
        <p>User: tester.user@securenotes.app / TesterUser@123</p>
        <p>Admin: tester.admin@securenotes.app / TesterAdmin@123</p>
      </div>
    </div>
  );
}
