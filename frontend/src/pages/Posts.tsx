import { useState, type FormEvent } from "react";
import api, { getErrorMessage } from "@/api/axios";
import ErrorBanner from "@/components/ErrorBanner";
import { FieldError } from "@/components/FieldError";
import { SearchIcon } from "@/components/Icons";
import type { Post, UserPostsResponse } from "@/types";
import {
  inputClassName,
  userIdLookupSchema,
  validateForm,
  type FieldErrors,
} from "@/validations/schemas";

export default function Posts() {
  const [userId, setUserId] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const validation = validateForm(userIdLookupSchema, { userId });
    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    setHasSearched(true);
    try {
      const { data } = await api.get<UserPostsResponse>(
        `/admin/users/${validation.data.userId}/posts`
      );
      setPosts(data.data.posts);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load posts"));
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            User Posts
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Retrieve posts for a given user via MongoDB{" "}
            <code className="font-mono text-mono-sm">$lookup</code> aggregation.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-light-surface-container-lowest rounded-lg shadow-sm border border-light-outline-variant p-gutter-lg flex flex-col sm:flex-row items-stretch sm:items-end gap-gutter-md"
        >
          <label className="flex-1 flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">
              Enter User ID
            </span>
            <div className="relative flex items-center">
              <SearchIcon className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none" />
              <input
                placeholder="24-character MongoDB User ID (copy from Users table)"
                className={inputClassName(
                  Boolean(fieldErrors.userId),
                  "pl-10 font-mono text-mono-sm"
                )}
                value={userId}
                onChange={(e) => {
                  setUserId(e.target.value);
                  if (fieldErrors.userId) {
                    setFieldErrors({});
                  }
                }}
                aria-invalid={Boolean(fieldErrors.userId)}
              />
            </div>
            <FieldError message={fieldErrors.userId} />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-opacity duration-state-change ease-state-change disabled:opacity-50"
          >
            {loading ? "Fetching..." : "Fetch Posts"}
          </button>
        </form>
      </section>

      <ErrorBanner message={error} />

      {loading && (
        <p className="font-body text-body-md text-light-on-surface-variant">
          Loading posts...
        </p>
      )}

      <section aria-label="Fetched user posts" className="flex flex-col gap-gutter-md">
        {posts.map((p) => (
          <article
            key={p._id}
            className="bg-light-surface-container-lowest rounded-lg shadow-sm border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <header>
              <h2 className="font-headline text-title-md text-light-on-surface">
                {p.title ?? "(untitled)"}
              </h2>
            </header>
            <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-wrap max-w-prose">
              {p.content ?? p.body}
            </p>
            {p.author && (
              <footer className="pt-gutter-xs">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-surface-container border border-light-outline-variant text-light-on-surface-variant font-label text-label-sm">
                  Author: {p.author.name ?? p.author.email}
                </span>
              </footer>
            )}
          </article>
        ))}

        {!loading && !error && hasSearched && posts.length === 0 && (
          <div className="bg-light-surface-container-lowest rounded-lg shadow-sm border border-light-outline-variant p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
            No posts found for this user.
          </div>
        )}
      </section>
    </div>
  );
}
