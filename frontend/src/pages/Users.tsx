import { useEffect, useState, type FormEvent } from "react";
import api, { getErrorMessage, getFieldErrors } from "@/api/axios";
import { FieldError } from "@/components/FieldError";
import Pagination from "@/components/Pagination";
import type { Role, User, PaginatedUsers } from "@/types";
import {
  adminCreateUserSchema,
  adminUpdateUserSchema,
  inputClassName,
  validateForm,
  type FieldErrors,
} from "@/validations/schemas";

interface UserForm {
  name: string;
  email: string;
  password: string;
  role: Role;
  interests: string;
}

const emptyForm: UserForm = {
  name: "",
  email: "",
  password: "",
  role: "user",
  interests: "",
};

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchUsers = async (p = 1) => {
    try {
      const { data } = await api.get<PaginatedUsers>(
        `/admin/users?page=${p}&limit=10`
      );
      setUsers(data.users);
      setTotalPages(data.pagination.totalPages);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load users"));
    }
  };

  useEffect(() => {
    fetchUsers(page);
  }, [page]);

  const updateField = <K extends keyof UserForm>(field: K, value: UserForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const validation = editingId
      ? validateForm(adminUpdateUserSchema, form)
      : validateForm(adminCreateUserSchema, form);

    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      if (editingId) {
        await api.patch(`/admin/users/${editingId}`, validation.data);
      } else {
        await api.post("/admin/users", validation.data);
      }
      setForm(emptyForm);
      setEditingId(null);
      fetchUsers(page);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err, "Operation failed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (u: User) => {
    setForm({
      name: u.name,
      email: u.email,
      password: "",
      role: u.role,
      interests: (u.interests ?? []).join(", "),
    });
    setEditingId(u._id);
    setFieldErrors({});
    setError("");
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFieldErrors({});
    setError("");
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this user?")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      fetchUsers(page);
    } catch (err) {
      setError(getErrorMessage(err, "Delete failed"));
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Manage Users</h2>
      {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white p-4 rounded shadow mb-6 grid grid-cols-1 md:grid-cols-2 gap-2"
      >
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
        {!editingId && (
          <div>
            <input
              type="password"
              placeholder="Password (8-72 chars)"
              className={inputClassName(Boolean(fieldErrors.password))}
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
            />
            <FieldError message={fieldErrors.password} />
          </div>
        )}
        <div>
          <select
            className={inputClassName(Boolean(fieldErrors.role))}
            value={form.role}
            onChange={(e) => updateField("role", e.target.value as Role)}
            aria-invalid={Boolean(fieldErrors.role)}
          >
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>
          <FieldError message={fieldErrors.role} />
        </div>
        <div className={editingId ? "" : "md:col-span-2"}>
          <input
            placeholder="Interests (comma separated, max 10)"
            className={inputClassName(Boolean(fieldErrors.interests))}
            value={form.interests}
            onChange={(e) => updateField("interests", e.target.value)}
            aria-invalid={Boolean(fieldErrors.interests)}
          />
          <FieldError message={fieldErrors.interests} />
        </div>
        <div className="md:col-span-2 flex gap-2">
          <button
            disabled={isSubmitting}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
          >
            {isSubmitting
              ? "Saving..."
              : editingId
              ? "Update User"
              : "Add User"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={handleCancel}
              className="bg-gray-300 px-4 py-2 rounded"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-2">Name</th>
              <th className="text-left p-2">Email</th>
              <th className="text-left p-2">Role</th>
              <th className="text-left p-2">Interests</th>
              <th className="text-left p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t">
                <td className="p-2">{u.name}</td>
                <td className="p-2">{u.email}</td>
                <td className="p-2">
                  <span
                    className={`px-2 py-0.5 rounded text-xs ${
                      u.role === "admin"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="p-2">{(u.interests ?? []).join(", ")}</td>
                <td className="p-2 space-x-2">
                  <button
                    onClick={() => handleEdit(u)}
                    className="text-indigo-600 hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(u._id)}
                    className="text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="p-4 text-center text-gray-500">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
