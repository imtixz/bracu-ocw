import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navigation from "./components/Navigation";
import { MagicLinkForm } from "./components/MagicLinkForm";
import { VerifyMagicLink } from "./pages/VerifyMagicLink";
import Homepage from "./pages/Homepage";
import Profile from "./pages/Profile";
import CourseDetails from "./pages/CourseDetails";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import { useAuth } from "./context/AuthContext";
import ModeratorDashboard from "./pages/ModeratorDashboard";
import Leaderboard from "./pages/Leaderboard";
import ModeratorRoute from "./components/ModeratorRoute";

function App() {
  const { loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/courses/:id" element={<CourseDetails />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/auth" element={<MagicLinkForm />} />
          <Route path="/auth/verify" element={<VerifyMagicLink />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route
            path="/moderator"
            element={
              <ModeratorRoute>
                <ModeratorDashboard />
              </ModeratorRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
