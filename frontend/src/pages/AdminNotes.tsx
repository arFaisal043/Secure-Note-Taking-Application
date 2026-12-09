import { useEffect, useState } from "react";
import api, { getErrorMessage } from "@/api/axios";
import Pagination from "@/components/Pagination";
import type { Note, PaginatedNotes } from "@/types";

function getAuthorLabel(note: Note): string {
  if (!note.userId) return "unknown";
  if (typeof note.userId === "string") return note.userId;
  return note.userId.name ?? note.userId.email ?? "unknown";
}

export default function AdminNotes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get<PaginatedNotes>(
          `/admin/notes?page=${page}&limit=10`
        );
        setNotes(data.notes);
        setTotalPages(data.pagination.totalPages);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load notes"));
      }
    })();
  }, [page]);

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">All Notes (Admin)</h2>
      {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
      <div className="space-y-3">
        {notes.map((note) => (
          <div key={note._id} className="bg-white p-4 rounded shadow">
            <div className="flex justify-between">
              <h3 className="font-semibold">{note.title}</h3>
              <span className="text-xs text-gray-500">
                by {getAuthorLabel(note)}
              </span>
            </div>
            <p className="text-gray-700 whitespace-pre-wrap">{note.content}</p>
          </div>
        ))}
        {notes.length === 0 && <p className="text-gray-500">No notes found.</p>}
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}