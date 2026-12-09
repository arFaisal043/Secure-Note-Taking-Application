import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow mb-6">
      <div className="max-w-5xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="font-bold text-lg text-indigo-600">
          SecureNotes
        </Link>
        <div className="flex gap-4 items-center text-sm">
          {user ? (
            <>
              <Link to="/notes" className="hover:text-indigo-600">My Notes</Link>
              <Link to="/posts" className="hover:text-indigo-600">Posts</Link>
              {user.role === "admin" && (
                <>
                  <Link to="/users" className="hover:text-indigo-600">Users</Link>
                  <Link to="/admin/notes" className="hover:text-indigo-600">All Notes</Link>
                  <Link to="/admin/interests" className="hover:text-indigo-600">Interests</Link>
                </>
              )}
              <span className="text-gray-500">
                {user.name} ({user.role})
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-indigo-600">Login</Link>
              <Link to="/register" className="hover:text-indigo-600">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}