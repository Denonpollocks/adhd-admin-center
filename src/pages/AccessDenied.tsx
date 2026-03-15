import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function AccessDenied() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-lg bg-white shadow-md p-8 text-center">
        <h1 className="text-xl font-bold text-gray-900 mb-2">Access denied</h1>
        <p className="text-gray-600 mb-6">
          Your account {user?.email ?? ''} does not have access to the admin platform.
        </p>
        <button
          onClick={handleSignOut}
          className="rounded-md bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-900"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
