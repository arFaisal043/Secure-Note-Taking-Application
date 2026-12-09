import { useEffect, useState, type FormEvent } from "react";
import api, { getErrorMessage } from "@/api/axios";
import Pagination from "@/components/Pagination";
import type { Note, PaginatedNotes } from "@/types";

interface NoteForm {
  title: string;
  content: string;
}

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [form, setForm] = useState<NoteForm>({ title: "", content: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchNotes = async (p = 1) => {
    try {
      const { data } = await api.get<PaginatedNotes>(
        `/notes?page=${p}&limit=5`
      );
      setNotes(data.notes);
      setTotalPages(data.pagination.totalPages);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load notes"));
    }
  };

  useEffect(() => {
    fetchNotes(page);
  }, [page]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        await api.patch(`/notes/${editingId}`, form);
      } else {
        await api.post("/notes", form);
      }
      setForm({ title: "", content: "" });
      setEditingId(null);
      fetchNotes(page);
    } catch (err) {
      setError(getErrorMessage(err, "Operation failed"));
    }
  };

  const handleEdit = (note: Note) => {
    setForm({ title: note.title, content: note.content });
    setEditingId(note._id);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this note?")) return;
    try {
      await api.delete(`/notes/${id}`);
      fetchNotes(page);
    } catch (err) {
      setError(getErrorMessage(err, "Delete failed"));
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">My Notes</h2>
      {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded shadow mb-6 space-y-2"
      >
        <input
          placeholder="Title"
          className="w-full border p-2 rounded"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <textarea
          placeholder="Content"
          className="w-full border p-2 rounded"
          rows={3}
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          required
        />
        <div className="flex gap-2">
          <button className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">
            {editingId ? "Update" : "Add Note"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ title: "", content: "" });
              }}
              className="bg-gray-300 px-4 py-2 rounded"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {notes.length === 0 && <p className="text-gray-500">No notes yet.</p>}
        {notes.map((note) => (
          <div key={note._id} className="bg-white p-4 rounded shadow">
            <h3 className="font-semibold">{note.title}</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{note.content}</p>
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => handleEdit(note)}
                className="text-sm text-indigo-600 hover:underline"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(note._id)}
                className="text-sm text-red-600 hover:underline"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}