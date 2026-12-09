import { useEffect, useState } from "react";
import api, { getErrorMessage } from "@/api/axios";
import type { InterestGroup } from "@/types";

export default function Interests() {
  const [groups, setGroups] = useState<InterestGroup[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get<{ data: InterestGroup[] }>(
          "/admin/analytics/users-by-interest"
        );
        setGroups(data.data);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load interests"));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-1">Users Grouped by Interest</h2>
      <p className="text-sm text-gray-500 mb-4">
        Aggregation Pipeline (single <code>aggregate()</code> call, one collection)
      </p>
      {error && <p className="text-red-500 text-sm mb-2">{error}</p>}
      {loading && <p>Loading...</p>}
      <div className="space-y-3">
        {groups.map((g) => (
          <div key={g._id ?? "__none"} className="bg-white p-4 rounded shadow">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-indigo-600">
                {g._id ?? "(no interest)"}
              </h3>
              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
                {g.totalUsers} user{g.totalUsers !== 1 && "s"}
              </span>
            </div>
            <ul className="text-sm text-gray-700 space-y-1">
              {(g.users ?? []).map((u) => (
                <li key={u.id}>
                  {u.name} — <span className="text-gray-500">{u.email}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {!loading && groups.length === 0 && (
          <p className="text-gray-500">No interests data.</p>
        )}
      </div>
    </div>
  );
}