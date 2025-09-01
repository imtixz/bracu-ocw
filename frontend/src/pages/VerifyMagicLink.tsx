import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { authService } from "../services/auth";
import { useAuth } from "../context/AuthContext";

export const VerifyMagicLink: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [status, setStatus] = useState<"verifying" | "success" | "error">(
    "verifying"
  );
  const [error, setError] = useState("");
  const hasStartedVerification = useRef(false);
  const token = searchParams.get("token");

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (isAuthenticated || hasStartedVerification.current) {
      return;
    }

    if (!token) {
      setStatus("error");
      setError("Invalid magic link - no token provided");
      return;
    }

    hasStartedVerification.current = true;

    const verifyToken = async () => {
      setStatus("verifying");

      try {
        const result = await authService.verifyMagicLink(token);
        login(result.user, result.access_token);
        setStatus("success");

        setTimeout(() => {
          navigate("/", { replace: true });
        }, 1500);
      } catch (err: any) {
        setStatus("error");
        setError(err.response?.data?.message || "Failed to verify magic link");
      }
    };

    verifyToken();
  }, [token, login, navigate, isAuthenticated]);

  if (status === "verifying") {
    return (
      <div className="min-h-screen bg-white font-mono flex items-center justify-center">
        <div className="border-4 border-black p-12 shadow-[12px_12px_0px_0px_black] text-center">
          <div className="w-16 h-16 border-4 border-black border-t-transparent animate-spin mx-auto mb-6"></div>
          <h2 className="text-2xl font-bold uppercase tracking-wider mb-4">
            Verifying Magic Link
          </h2>
          <p className="text-lg">Please wait while we sign you in.</p>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="min-h-screen bg-white font-mono flex items-center justify-center">
        <div className="border-4 border-black p-12 shadow-[12px_12px_0px_0px_black] text-center">
          <div className="w-16 h-16 border-4 border-black bg-black mx-auto mb-6 flex items-center justify-center">
            <div className="w-6 h-3 border-l-2 border-b-2 border-white transform rotate-45 -translate-y-1"></div>
          </div>
          <h2 className="text-2xl font-bold uppercase tracking-wider mb-4">
            Welcome to BRACU OCW!
          </h2>
          <p className="text-lg mb-2">You have been successfully signed in.</p>
          <p className="text-sm uppercase tracking-wider">
            Redirecting to your dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-mono flex items-center justify-center">
      <div className="border-4 border-black p-12 shadow-[12px_12px_0px_0px_black] text-center">
        <div className="w-16 h-16 border-4 border-black bg-black mx-auto mb-6 flex items-center justify-center">
          <div className="w-8 h-1 bg-white transform rotate-45"></div>
          <div className="w-8 h-1 bg-white transform -rotate-45 absolute"></div>
        </div>
        <h2 className="text-2xl font-bold uppercase tracking-wider mb-4">
          Verification Failed
        </h2>
        <p className="text-lg mb-8">{error}</p>
        <button
          onClick={() => navigate("/")}
          className="border-2 border-black px-8 py-4 bg-black text-white font-bold uppercase tracking-wider hover:bg-white hover:text-black transition-colors"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};
