import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { AuthProvider } from "./context/AuthContext";
import AnimatedBackground from "./components/AnimatedBackground";
import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import DashboardPage from "./pages/DashboardPage";
import WorkspacePage from "./pages/WorkspacePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

const CodingLabPage = lazy(() => import("./pages/CodingLabPage"));

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col relative text-ink">
        <AnimatedBackground />
        <Header />

        <div className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/workspace"
              element={
                <ProtectedRoute>
                  <WorkspacePage />
                </ProtectedRoute>
              }
            />
            <Route path="/coding-lab" element={
              <ProtectedRoute>
                <Suspense fallback={<p role="status" className="p-6 text-sm">Loading the coding lab…</p>}>
                  <CodingLabPage />
                </Suspense>
              </ProtectedRoute>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>

        <footer className="border-t-2 border-ink bg-ivory mt-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-graphite">
            <span className="font-medium">
              Adaptive AI Coding Mentor — Qwen (local, via Ollama) by default; Gemini and Groq optional via API keys, with automatic fallback to Qwen.
            </span>
            <span className="font-mono text-[11px] font-semibold bg-butterSoft border-2 border-ink px-2.5 py-1 rounded-full shrink-0">
              AACM · L1–L6
            </span>
          </div>
        </footer>
      </div>
    </AuthProvider>
  );
}
