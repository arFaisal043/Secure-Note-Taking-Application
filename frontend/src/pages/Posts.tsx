import { useState, type FormEvent } from "react";
import api, { getErrorMessage } from "@/api/axios";
import { FieldError } from "@/components/FieldError";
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
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-1">User Posts</h2>
      <p className="text-sm text-gray-500 mb-4">
        Retrieves posts for a given user via a single aggregation pipeline with{" "}
        <code>$lookup</code>.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white p-4 rounded shadow mb-6 flex items-start gap-2"
      >
        <div className="flex-1">
          <input
            placeholder="Enter user ID (24-character hex)"
            className={inputClassName(Boolean(fieldErrors.userId))}
            value={userId}
            onChange={(e) => {
              setUserId(e.target.value);
              if (fieldErrors.userId) {
                setFieldErrors({});
              }
            }}
            aria-invalid={Boolean(fieldErrors.userId)}
          />
          <FieldError message={fieldErrors.userId} />
        </div>
        <button
          disabled={loading}
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "Fetching..." : "Fetch Posts"}
        </button>
      </form>

      {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
      {loading && <p>Loading...</p>}

      <div className="space-y-3">
        {posts.map((p) => (
          <div key={p._id} className="bg-white p-4 rounded shadow">
            <h3 className="font-semibold">{p.title ?? "(untitled)"}</h3>
            <p className="text-gray-700 whitespace-pre-wrap">
              {p.content ?? p.body}
            </p>
            {p.author && (
              <p className="text-xs text-gray-500 mt-2">
                Author: {p.author.name ?? p.author.email}
              </p>
            )}
          </div>
        ))}
        {!loading && !error && hasSearched && posts.length === 0 && (
          <p className="text-gray-500">No posts found for this user.</p>
        )}
      </div>
    </div>
  );
}
