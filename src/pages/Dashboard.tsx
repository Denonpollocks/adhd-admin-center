import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getAppStats } from '../lib/appApi';
import type { Tier } from '../types/database';

type TierCount = { tier: Tier; count: number };

export function Dashboard() {
  const { session } = useAuth();
  const [totalUsers, setTotalUsers] = useState<number | null>(null);
  const [tierCounts, setTierCounts] = useState<TierCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = session?.access_token;
      if (!token) {
        setLoading(false);
        return;
      }
      const { data, error: e } = await getAppStats(token);
      if (cancelled) return;
      if (e) {
        setError(e);
        setLoading(false);
        return;
      }
      if (data) {
        setTotalUsers(data.total);
        setTierCounts([
          { tier: 'beginner', count: data.tierCounts.beginner },
          { tier: 'premium', count: data.tierCounts.premium },
          { tier: 'pro', count: data.tierCounts.pro },
        ]);
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [session?.access_token]);

  if (loading) return <div className="text-gray-500">Loading dashboard...</div>;
  if (error) {
    const isInvalidJwt = error.toLowerCase().includes('invalid jwt') || error.toLowerCase().includes('unauthorized') || error.includes('401');
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
        <p className="font-medium">Error: {error}</p>
        {isInvalidJwt && (
          <p className="mt-2 text-sm">
            <strong>Invalid JWT</strong> means your session was created with a different Supabase project. In <code className="bg-red-100 px-1 rounded">.env</code> set <code className="bg-red-100 px-1 rounded">VITE_PLATFORM_SUPABASE_URL</code> and <code className="bg-red-100 px-1 rounded">VITE_PLATFORM_SUPABASE_ANON_KEY</code> to <strong>Admin-Centre</strong> (platform) values only. Restart the dev server, sign out, then sign in again.
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="rounded-lg bg-white p-4 shadow border border-gray-200">
          <p className="text-sm font-medium text-gray-500">Total users</p>
          <p className="text-2xl font-bold text-gray-900">{totalUsers ?? 0}</p>
        </div>
        {tierCounts.map(({ tier, count }) => (
          <div key={tier} className="rounded-lg bg-white p-4 shadow border border-gray-200">
            <p className="text-sm font-medium text-gray-500 capitalize">{tier}</p>
            <p className="text-2xl font-bold text-gray-900">{count}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          to="/users"
          className="rounded-lg bg-white p-4 shadow border border-gray-200 hover:border-indigo-300 hover:shadow-md transition"
        >
          <h3 className="font-semibold text-gray-900">Users</h3>
          <p className="text-sm text-gray-500">View and manage user profiles and tiers.</p>
        </Link>
        <Link
          to="/billing"
          className="rounded-lg bg-white p-4 shadow border border-gray-200 hover:border-indigo-300 hover:shadow-md transition"
        >
          <h3 className="font-semibold text-gray-900">Billing</h3>
          <p className="text-sm text-gray-500">Plans and payment provider setup.</p>
        </Link>
        <Link
          to="/help"
          className="rounded-lg bg-white p-4 shadow border border-gray-200 hover:border-indigo-300 hover:shadow-md transition"
        >
          <h3 className="font-semibold text-gray-900">Help Center</h3>
          <p className="text-sm text-gray-500">Articles and support tickets.</p>
        </Link>
      </div>
    </div>
  );
}
