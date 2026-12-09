import { useEffect, useState, type FormEvent } from "react";
import api, { getErrorMessage } from "@/api/axios";
import Pagination from "@/components/Pagination";
import type { Role, User, PaginatedUsers } from "@/types";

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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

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

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    try {
      const payload = {
        name: form.name,
        email: form.email,
        role: form.role,
        interests: form.interests
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        ...(form.password ? { password: form.password } : {}),
      };
      if (editingId) {
        await api.patch(`/admin/users/${editingId}`, payload);
      } else {
        await api.post("/admin/users", payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      fetchUsers(page);
    } catch (err) {
      setError(getErrorMessage(err, "Operation failed"));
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
        className="bg-white p-4 rounded shadow mb-6 grid grid-cols-1 md:grid-cols-2 gap-2"
      >
        <input
          placeholder="Name"
          className="border p-2 rounded"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          type="email"
          placeholder="Email"
          className="border p-2 rounded"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder={editingId ? "New password (optional)" : "Password"}
          className="border p-2 rounded"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required={!editingId}
        />
        <select
          className="border p-2 rounded"
          value={form.role}
          onChange={(e) =>
            setForm({ ...form, role: e.target.value as Role })
          }
        >
          <option value="user">user</option>
          <option value="admin">admin</option>
        </select>
        <input
          placeholder="Interests (comma separated)"
          className="border p-2 rounded md:col-span-2"
          value={form.interests}
          onChange={(e) => setForm({ ...form, interests: e.target.value })}
        />
        <div className="md:col-span-2 flex gap-2">
          <button className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">
            {editingId ? "Update User" : "Add User"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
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
