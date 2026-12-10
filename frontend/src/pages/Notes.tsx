import { useEffect, useState, type FormEvent } from "react";
import api, { getErrorMessage, getFieldErrors } from "@/api/axios";
import ErrorBanner from "@/components/ErrorBanner";
import { FieldError } from "@/components/FieldError";
import Pagination from "@/components/Pagination";
import type { Note, PaginatedNotes } from "@/types";
import {
  inputClassName,
  noteSchema,
  validateForm,
  type FieldErrors,
} from "@/validations/schemas";

interface NoteForm {
  title: string;
  content: string;
}

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [form, setForm] = useState<NoteForm>({ title: "", content: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchNotes = async (p = 1) => {
    try {
      const { data } = await api.get<PaginatedNotes>(
        `/notes?page=${p}&limit=6`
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

  const updateField = (field: keyof NoteForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const validation = validateForm(noteSchema, form);
    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    try {
      if (editingId) {
        await api.patch(`/notes/${editingId}`, validation.data);
      } else {
        await api.post("/notes", validation.data);
      }
      setForm({ title: "", content: "" });
      setEditingId(null);
      fetchNotes(page);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err, "Operation failed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (note: Note) => {
    setForm({ title: note.title, content: note.content });
    setEditingId(note._id);
    setFieldErrors({});
    setError("");
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm({ title: "", content: "" });
    setFieldErrors({});
    setError("");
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
    <div className="flex flex-col gap-gutter-xl">
      <ErrorBanner message={error} />

      <section aria-labelledby="add-note-heading">
        <article className="bg-light-surface-container-lowest rounded-lg shadow-sm border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <header>
            <h1
              id="add-note-heading"
              className="font-headline text-headline-md text-light-on-surface"
            >
              {editingId ? "Edit Note" : "Add a Note"}
            </h1>
          </header>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-gutter-md"
          >
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">
                Title
              </span>
              <input
                placeholder="e.g., JWT Rotation Checklist"
                className={inputClassName(Boolean(fieldErrors.title))}
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                aria-invalid={Boolean(fieldErrors.title)}
              />
              <FieldError message={fieldErrors.title} />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-light-on-surface">
                Content
              </span>
              <textarea
                placeholder="Write your note content here..."
                className={inputClassName(Boolean(fieldErrors.content))}
                rows={4}
                value={form.content}
                onChange={(e) => updateField("content", e.target.value)}
                aria-invalid={Boolean(fieldErrors.content)}
              />
              <FieldError message={fieldErrors.content} />
            </label>

            <div className="flex items-center justify-end gap-gutter-sm">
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
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-opacity duration-state-change ease-state-change disabled:opacity-50"
              >
                {isSubmitting
                  ? "Saving..."
                  : editingId
                  ? "Update Note"
                  : "Add Note"}
              </button>
            </div>
          </form>
        </article>
      </section>

      <section
        aria-labelledby="my-notes-heading"
        className="flex flex-col gap-gutter-md"
      >
        <h2
          id="my-notes-heading"
          className="font-headline text-headline-md text-light-on-surface"
        >
          My Notes
        </h2>

        {notes.length === 0 ? (
          <div className="bg-light-surface-container-lowest rounded-lg shadow-sm border border-light-outline-variant p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
            No notes yet. Create your first note above.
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
                    <h3 className="font-headline text-title-md text-light-on-surface">
                      {note.title}
                    </h3>
                  </header>
                  <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-wrap">
                    {note.content}
                  </p>
                </div>

                <footer className="flex items-center justify-end gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => handleEdit(note)}
                    className="font-label text-label-lg text-light-primary hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(note._id)}
                    className="font-label text-label-lg text-light-on-error-container hover:underline"
                  >
                    Delete
                  </button>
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
