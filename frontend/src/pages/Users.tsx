import { useEffect, useState, type FormEvent } from "react";
import api, { getErrorMessage, getFieldErrors } from "@/api/axios";
import ErrorBanner from "@/components/ErrorBanner";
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
    <div className="flex flex-col gap-gutter-xl">
      <h1 className="font-headline text-headline-lg text-light-on-surface">
        Manage Users
      </h1>

      <ErrorBanner message={error} />

      <section aria-labelledby="add-user-heading">
        <article className="bg-light-surface-container-lowest rounded-lg shadow-sm border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <header>
            <h2
              id="add-user-heading"
              className="font-headline text-headline-md text-light-on-surface"
            >
              {editingId ? "Edit User" : "Add a User"}
            </h2>
          </header>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md"
          >
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">
                Name
              </span>
              <input
                placeholder="David Kim"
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
                placeholder="david.kim@gmail.com"
                className={inputClassName(Boolean(fieldErrors.email))}
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
              />
              <FieldError message={fieldErrors.email} />
            </label>

            {!editingId && (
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
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">
                Role
              </span>
              <select
                className={inputClassName(Boolean(fieldErrors.role))}
                value={form.role}
                onChange={(e) => updateField("role", e.target.value as Role)}
                aria-invalid={Boolean(fieldErrors.role)}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
              <FieldError message={fieldErrors.role} />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">
                Interests
              </span>
              <input
                placeholder="chess, cryptography, reading"
                className={inputClassName(Boolean(fieldErrors.interests))}
                value={form.interests}
                onChange={(e) => updateField("interests", e.target.value)}
                aria-invalid={Boolean(fieldErrors.interests)}
              />
              <FieldError message={fieldErrors.interests} />
            </label>

            <div className="flex items-end justify-end gap-gutter-sm">
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full lg:w-auto inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-opacity duration-state-change ease-state-change disabled:opacity-50"
              >
                {isSubmitting
                  ? "Saving..."
                  : editingId
                  ? "Update User"
                  : "Add User"}
              </button>
            </div>
          </form>
        </article>
      </section>

      <section aria-label="Users directory" className="flex flex-col gap-gutter-md">
        <div className="bg-light-surface-container-lowest rounded-lg shadow-sm border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3.5 font-label text-label-sm text-light-on-surface-variant uppercase"
                >
                  Name
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 font-label text-label-sm text-light-on-surface-variant uppercase"
                >
                  Email
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 font-label text-label-sm text-light-on-surface-variant uppercase"
                >
                  Role
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 font-label text-label-sm text-light-on-surface-variant uppercase"
                >
                  Interests
                </th>
                <th
                  scope="col"
                  className="px-6 py-3.5 font-label text-label-sm text-light-on-surface-variant uppercase text-right"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {users.map((u) => (
                <tr
                  key={u._id}
                  className="hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change"
                >
                  <td className="px-6 py-4">
                    <div className="font-label text-label-lg text-light-on-surface">
                      {u.name}
                    </div>
                    <div className="font-mono text-[11px] text-light-outline">
                      {u._id}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-body text-body-md text-light-on-surface-variant">
                    {u.email}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        u.role === "admin"
                          ? "bg-light-secondary-container text-light-on-secondary-container"
                          : "bg-light-surface-container border border-light-outline-variant text-light-on-surface-variant"
                      }`}
                    >
                      {u.role === "admin" ? "Admin" : "User"}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-body text-body-md text-light-on-surface-variant">
                    {(u.interests ?? []).length > 0
                      ? u.interests.join(", ")
                      : "—"}
                  </td>
                  <td className="px-6 py-4 text-right space-x-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleEdit(u)}
                      className="font-label text-label-lg text-light-primary hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(u._id)}
                      className="font-label text-label-lg text-light-on-error-container hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center font-body text-body-md text-light-on-surface-variant"
                  >
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </section>
    </div>
  );
}
