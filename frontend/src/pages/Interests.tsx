import { useEffect, useState } from "react";
import api, { getErrorMessage } from "@/api/axios";
import ErrorBanner from "@/components/ErrorBanner";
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
    <div className="flex flex-col gap-gutter-xl">
      <h1 className="font-headline text-headline-lg text-light-on-surface">
        Users Grouped by Interest
      </h1>

      <ErrorBanner message={error} />

      {loading && (
        <p className="font-body text-body-md text-light-on-surface-variant">
          Loading interest groups...
        </p>
      )}

      {!loading && groups.length === 0 && !error ? (
        <div className="bg-light-surface-container-lowest rounded-lg shadow-sm border border-light-outline-variant p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
          No interests data available.
        </div>
      ) : (
        <section
          aria-label="Interest groups"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"
        >
          {groups.map((g) => (
            <article
              key={g._id ?? "__none"}
              className="bg-light-surface-container-lowest rounded-lg shadow-sm border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md h-full"
            >
              <header className="flex items-center justify-between gap-2 pb-gutter-sm border-b border-light-outline-variant">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  {g._id ?? "(no interest)"}
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm tabular-nums shrink-0">
                  {g.totalUsers} user{g.totalUsers !== 1 && "s"}
                </span>
              </header>
              <ul className="list-disc list-inside flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant">
                {(g.users ?? []).map((u) => (
                  <li key={u.id}>
                    {u.name} - {u.email}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
