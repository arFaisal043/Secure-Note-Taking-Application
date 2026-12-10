import { Link, NavLink, useNavigate } from "react-router-dom";
import { LockIcon } from "@/components/Icons";
import { useAuth } from "@/context/AuthContext";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? "font-label text-label-lg text-light-primary border-b-2 border-light-primary pb-0.5"
    : "font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="bg-light-surface-container-lowest border-b border-light-outline-variant sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <Link to="/notes" className="flex items-center gap-2">
          <LockIcon className="w-5 h-5 text-light-primary" />
          <span className="font-headline text-headline-md text-light-primary">
            SecureNotes
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex flex-wrap items-center gap-gutter-lg"
        >
          <NavLink to="/notes" className={navLinkClass}>
            My Notes
          </NavLink>
          {user.role === "admin" && (
            <>
              <NavLink to="/posts" className={navLinkClass}>
                Posts
              </NavLink>
              <NavLink to="/users" className={navLinkClass}>
                Users
              </NavLink>
              <NavLink to="/admin/notes" className={navLinkClass}>
                All Notes
              </NavLink>
              <NavLink to="/admin/interests" className={navLinkClass}>
                Interests
              </NavLink>
            </>
          )}

          <div className="flex items-center gap-gutter-sm pl-gutter-md border-l border-light-outline-variant">
            <span className="font-label text-label-lg text-light-on-surface">
              {user.name}
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                user.role === "admin"
                  ? "bg-light-secondary-container text-light-on-secondary-container"
                  : "bg-light-surface-container border border-light-outline-variant text-light-on-surface-variant"
              }`}
            >
              {user.role === "admin" ? "Admin" : "User"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-light-error text-light-on-error font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error transition-opacity duration-state-change ease-state-change"
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}
