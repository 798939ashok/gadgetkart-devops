import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { auth } from "../api";

export default function Navbar() {
  const navigate = useNavigate();
  useLocation(); // re-render on route change so auth state stays fresh
  const user = auth.getUser();
  const loggedIn = !!auth.getToken();

  const logout = () => {
    auth.clear();
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `rounded-md px-3 py-1.5 text-sm font-medium transition ${
      isActive ? "bg-brand-100 text-brand-700" : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
            G
          </span>
          <span className="text-lg font-bold text-slate-900">
            Gadget<span className="text-brand-600">Kart</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {loggedIn ? (
            <>
              <NavLink to="/dashboard" className={linkClass}>Home</NavLink>
              <NavLink to="/cart" className={linkClass}>Cart</NavLink>
              <span className="hidden text-sm text-slate-500 sm:inline">
                Hi, {user?.name?.split(" ")[0]}
              </span>
              <button
                onClick={logout}
                className="rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Login</NavLink>
              <NavLink to="/signup" className={linkClass}>Signup</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
