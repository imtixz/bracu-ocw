import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navigation: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
  };

  return (
    <nav className="border-b-4 border-black bg-white font-mono">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center h-20">
          <div className="flex-shrink-0">
            <Link
              to="/"
              className="text-lg md:text-xl font-bold uppercase tracking-wider hover:bg-black hover:text-white px-2 md:px-4 py-2 transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              <span className="hidden sm:inline">
                BRACU OpenCourseWare [unofficial]
              </span>
              <span className="sm:hidden">BRACU OpenCourseWare</span>
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden border-2 border-black px-3 py-2 bg-white hover:bg-black hover:text-white transition-colors"
          >
            <div className="w-5 h-4 flex flex-col justify-between">
              <div className="w-full h-0.5 bg-current"></div>
              <div className="w-full h-0.5 bg-current"></div>
              <div className="w-full h-0.5 bg-current"></div>
            </div>
          </button>

          {/* Desktop menu */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              to="/leaderboard"
              className="border-2 border-black px-4 py-2 bg-white hover:bg-black hover:text-white text-sm font-bold uppercase tracking-wider transition-colors"
            >
              Leaderboard
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  className="border-2 border-black px-4 py-2 bg-white hover:bg-black hover:text-white text-sm font-bold uppercase tracking-wider transition-colors"
                >
                  Profile
                </Link>
                {user?.role === "admin" && (
                  <Link
                    to="/admin"
                    className="border-2 border-black px-4 py-2 bg-white hover:bg-black hover:text-white text-sm font-bold uppercase tracking-wider transition-colors"
                  >
                    Admin
                  </Link>
                )}
                {(user?.role === "admin" || user?.role === "moderator") && (
                  <Link
                    to="/moderator"
                    className="border-2 border-black px-4 py-2 bg-white hover:bg-black hover:text-white text-sm font-bold uppercase tracking-wider transition-colors"
                  >
                    Moderator
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="border-2 border-black px-4 py-2 bg-black text-white hover:bg-white hover:text-black text-sm font-bold uppercase tracking-wider transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="border-2 border-black px-4 py-2 bg-black text-white hover:bg-white hover:text-black text-sm font-bold uppercase tracking-wider transition-colors"
                >
                  Login / Sign Up
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t-2 border-black">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link
                to="/leaderboard"
                onClick={() => setIsMenuOpen(false)}
                className="block border-2 border-black px-4 py-3 bg-white hover:bg-black hover:text-white text-sm font-bold uppercase tracking-wider transition-colors text-center"
              >
                Leaderboard
              </Link>
              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="block border-2 border-black px-4 py-3 bg-white hover:bg-black hover:text-white text-sm font-bold uppercase tracking-wider transition-colors text-center"
                  >
                    Profile
                  </Link>
                  {user?.role === "admin" && (
                    <Link
                      to="/admin"
                      onClick={() => setIsMenuOpen(false)}
                      className="block border-2 border-black px-4 py-3 bg-white hover:bg-black hover:text-white text-sm font-bold uppercase tracking-wider transition-colors text-center"
                    >
                      Admin
                    </Link>
                  )}
                  {(user?.role === "admin" || user?.role === "moderator") && (
                    <Link
                      to="/moderator"
                      onClick={() => setIsMenuOpen(false)}
                      className="block border-2 border-black px-4 py-3 bg-white hover:bg-black hover:text-white text-sm font-bold uppercase tracking-wider transition-colors text-center"
                    >
                      Moderator
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full border-2 border-black px-4 py-3 bg-black text-white hover:bg-white hover:text-black text-sm font-bold uppercase tracking-wider transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/auth"
                    onClick={() => setIsMenuOpen(false)}
                    className="block border-2 border-black px-4 py-3 bg-black text-white hover:bg-white hover:text-black text-sm font-bold uppercase tracking-wider transition-colors text-center"
                  >
                    Login / Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
