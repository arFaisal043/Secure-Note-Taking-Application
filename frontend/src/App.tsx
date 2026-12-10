import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Navbar from "@/components/Navbar";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Notes from "@/pages/Notes";
import AdminNotes from "@/pages/AdminNotes";
import Users from "@/pages/Users";
import Interests from "@/pages/Interests";
import Posts from "@/pages/Posts";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
          <Navbar />
          <main className="flex-1 w-full max-w-6xl mx-auto px-gutter-lg py-gutter-xl">
            <Routes>
              <Route path="/" element={<Navigate to="/notes" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route
                path="/notes"
                element={
                  <ProtectedRoute>
                    <Notes />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/posts"
                element={
                  <ProtectedRoute adminOnly>
                    <Posts />
                  </ProtectedRoute>
                }
              />

              {/* Admin-only routes */}
              <Route
                path="/users"
                element={
                  <ProtectedRoute adminOnly>
                    <Users />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/notes"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminNotes />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/interests"
                element={
                  <ProtectedRoute adminOnly>
                    <Interests />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/notes" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
