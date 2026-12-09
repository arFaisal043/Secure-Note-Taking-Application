import { useState } from "react";
import api, { getErrorMessage } from "@/api/axios";
import type { Post, UserPostsResponse } from "@/types";

export default function Posts() {
  const [userId, setUserId] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchPosts = async () => {
    const trimmed = userId.trim();
    if (!trimmed) return;
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get<UserPostsResponse>(
        `/admin/users/${trimmed}/posts`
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

      <div className="bg-white p-4 rounded shadow mb-6 flex gap-2">
        <input
          placeholder="Enter user ID"
          className="border p-2 rounded flex-1"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
        />
        <button
          onClick={fetchPosts}
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
        >
          Fetch Posts
        </button>
      </div>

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
        {!loading && !error && posts.length === 0 && userId && (
          <p className="text-gray-500">No posts found for this user.</p>
        )}
      </div>
    </div>
  );
}