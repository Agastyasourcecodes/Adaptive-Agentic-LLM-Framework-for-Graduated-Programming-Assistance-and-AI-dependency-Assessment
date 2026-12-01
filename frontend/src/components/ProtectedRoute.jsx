import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="bg-butterSoft border-2 border-ink rounded-2xl shadow-brutal-sm px-5 py-3.5 flex items-center gap-3">
          <span className="w-3 h-3 rounded-full bg-peach border-2 border-ink animate-bounce" />
          <span className="text-sm font-display font-semibold text-ink">Waking up your session…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}
