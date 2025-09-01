import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface ModeratorRouteProps {
  children: React.ReactNode;
}

const ModeratorRoute: React.FC<ModeratorRouteProps> = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (user?.role !== "admin" && user?.role !== "moderator") {
    return (
      <div className="p-5 text-center bg-red-100 text-red-800 m-5 rounded border border-red-200">
        <h2 className="text-xl font-bold mb-2">Access Denied</h2>
        <p>You need admin or moderator privileges to access this page.</p>
      </div>
    );
  }

  return <>{children}</>;
};

export default ModeratorRoute;
