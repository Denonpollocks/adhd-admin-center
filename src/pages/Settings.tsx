
export function Settings() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
      <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Environment</h2>
        <p className="text-sm text-gray-600">
          Supabase URL and anon key are set via <code className="bg-gray-100 px-1 rounded">.env</code> (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY). Admin access is controlled by the <code className="bg-gray-100 px-1 rounded">admin_users</code> table or VITE_ADMIN_EMAILS.
        </p>
        <a
          href="https://supabase.com/dashboard"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-sm text-indigo-600 hover:underline"
        >
          Open Supabase Dashboard →
        </a>
      </div>
    </div>
  );
}
