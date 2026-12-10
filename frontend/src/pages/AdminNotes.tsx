import { useEffect, useState } from "react";
import api, { getErrorMessage } from "@/api/axios";
import ErrorBanner from "@/components/ErrorBanner";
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
          `/admin/notes?page=${page}&limit=9`
        );
        setNotes(data.notes);
        setTotalPages(data.pagination.totalPages);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load notes"));
      }
    })();
  }, [page]);

  return (
    <div className="flex flex-col gap-gutter-xl">
      <h1 className="font-headline text-headline-lg text-light-on-surface">
        All Notes (Admin)
      </h1>

      <ErrorBanner message={error} />

      <section aria-label="All user notes" className="flex flex-col gap-gutter-md">
        {notes.length === 0 ? (
          <div className="bg-light-surface-container-lowest rounded-lg shadow-sm border border-light-outline-variant p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
            No notes found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {notes.map((note) => (
              <article
                key={note._id}
                className="bg-light-surface-container-lowest rounded-lg shadow-sm border border-light-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-md h-full"
              >
                <div className="flex flex-col gap-2">
                  <header>
                    <h2 className="font-headline text-title-md text-light-on-surface">
                      {note.title}
                    </h2>
                  </header>
                  <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-wrap">
                    {note.content}
                  </p>
                </div>

                <footer className="pt-gutter-sm border-t border-light-outline-variant">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container border border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                    Author: {getAuthorLabel(note)}
                  </span>
                </footer>
              </article>
            ))}
          </div>
        )}

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </section>
    </div>
  );
}
