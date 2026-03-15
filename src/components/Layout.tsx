import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const nav = [
  { to: '/', label: 'Dashboard' },
  { to: '/users', label: 'Users' },
  { to: '/billing', label: 'Billing' },
  { to: '/help', label: 'Help Center' },
  { to: '/settings', label: 'Settings' },
];

export function Layout() {
  const { signOut, user } = useAuth();
  const location = useLocation();

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-900">Health Platform</h2>
          <p className="text-xs text-gray-500 truncate mt-0.5">{user?.email}</p>
        </div>
        <nav className="flex-1 p-2 space-y-0.5">
          {nav.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`block rounded-md px-3 py-2 text-sm font-medium ${
                location.pathname === to
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-2 border-t border-gray-200">
          <button
            onClick={() => signOut()}
            className="w-full rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 text-left"
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}
