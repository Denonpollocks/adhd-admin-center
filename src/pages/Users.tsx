import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getAppProfiles, updateAppProfileTier } from '../lib/appApi';
import type { Profile, Tier } from '../types/database';

export function Users() {
  const { session } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterTier, setFilterTier] = useState<Tier | ''>('');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTier, setEditingTier] = useState<Record<string, Tier>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = session?.access_token;
      if (!token) {
        setLoading(false);
        return;
      }
      const { data, error: e } = await getAppProfiles(token, {
        tier: filterTier || undefined,
        search: searchQuery || undefined,
      });
      if (cancelled) return;
      if (e) {
        setError(e);
        setLoading(false);
        return;
      }
      setProfiles((data as Profile[]) ?? []);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [session?.access_token, filterTier, searchQuery]);

  const applySearch = () => setSearchQuery(searchInput);

  const updateTier = async (id: string, tier: Tier) => {
    const token = session?.access_token;
    if (!token) return;
    setSavingId(id);
    const { error: e } = await updateAppProfileTier(token, id, tier);
    setSavingId(null);
    if (e) {
      setError(e);
      return;
    }
    setEditingTier((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, tier } : p)));
  };

  if (loading) return <div className="text-gray-500">Loading users...</div>;
  if (error) return <div className="text-red-600">Error: {error}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Users</h1>
      <div className="mb-4 flex flex-wrap gap-4">
        <input
          type="search"
          placeholder="Search by name or ID..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && applySearch()}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm w-64"
        />
        <button
          type="button"
          onClick={applySearch}
          className="rounded-md bg-gray-200 px-3 py-2 text-sm hover:bg-gray-300"
        >
          Search
        </button>
        <select
          value={filterTier}
          onChange={(e) => setFilterTier((e.target.value || '') as Tier | '')}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All tiers</option>
          <option value="beginner">Beginner</option>
          <option value="premium">Premium</option>
          <option value="pro">Pro</option>
        </select>
      </div>
      <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Tier</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Onboarding</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {profiles.map((p) => (
              <tr key={p.id} className="bg-white">
                <td className="px-4 py-2 text-sm text-gray-900 font-mono truncate max-w-[120px]" title={p.id}>
                  {p.id.slice(0, 8)}…
                </td>
                <td className="px-4 py-2 text-sm text-gray-900">{p.full_name ?? '—'}</td>
                <td className="px-4 py-2 text-sm">
                  {editingTier[p.id] !== undefined ? (
                    <select
                      value={editingTier[p.id]}
                      onChange={(e) => setEditingTier((prev) => ({ ...prev, [p.id]: e.target.value as Tier }))}
                      className="rounded border border-gray-300 text-sm"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="premium">Premium</option>
                      <option value="pro">Pro</option>
                    </select>
                  ) : (
                    <span className="capitalize">{p.tier}</span>
                  )}
                </td>
                <td className="px-4 py-2 text-sm text-gray-600">
                  {p.onboarding_completed ? 'Yes' : 'No'}
                </td>
                <td className="px-4 py-2 text-sm text-gray-600">
                  {p.created_at ? new Date(p.created_at).toLocaleDateString() : '—'}
                </td>
                <td className="px-4 py-2 text-sm">
                  {editingTier[p.id] !== undefined ? (
                    <div className="flex gap-1">
                      <button
                        onClick={() => updateTier(p.id, editingTier[p.id])}
                        disabled={savingId === p.id}
                        className="text-indigo-600 hover:underline disabled:opacity-50"
                      >
                        {savingId === p.id ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        onClick={() => {
                          setEditingTier((prev) => {
                            const next = { ...prev };
                            delete next[p.id];
                            return next;
                          });
                        }}
                        className="text-gray-500 hover:underline"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setEditingTier((prev) => ({ ...prev, [p.id]: p.tier }))}
                      className="text-indigo-600 hover:underline"
                    >
                      Edit tier
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-gray-500">Showing {profiles.length} users.</p>
    </div>
  );
}
