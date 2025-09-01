import React, { useState } from "react";
import { authService } from "../services/auth";

interface MagicLinkFormProps {
  onSuccess?: () => void;
}

export const MagicLinkForm: React.FC<MagicLinkFormProps> = ({ onSuccess }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const result = await authService.sendMagicLink(email);
      setMessage(result.message);
      setEmail("");
      onSuccess?.();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to send magic link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-mono flex items-center justify-center">
      <div className="border-4 border-black p-12 shadow-[12px_12px_0px_0px_black] max-w-md w-full mx-4">
        <h2 className="text-2xl font-bold uppercase tracking-wider mb-4 text-center">
          Sign in to BRACU OCW
        </h2>
        <p className="text-sm uppercase tracking-wider mb-2 text-center">
          Enter your BRACU email to receive a magic link for authentication
        </p>
        <p className="text-xs uppercase mt-4 mb-8 text-center opacity-70">
          Only @g.bracu.ac.bd email addresses are allowed
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-bold uppercase tracking-wider mb-2"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              placeholder="yourname@g.bracu.ac.bd"
              className="w-full border-2 border-black px-4 py-3 font-mono text-sm bg-white focus:shadow-[4px_4px_0px_0px_black] outline-none disabled:bg-gray-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !email.trim()}
            className="w-full border-2 border-black px-6 py-4 bg-black text-white hover:bg-white hover:text-black disabled:bg-gray-400 disabled:text-white disabled:border-gray-400 transition-colors font-bold uppercase tracking-wider"
          >
            {loading ? "Sending..." : "Send Magic Link"}
          </button>
        </form>

        {message && (
          <div className="mt-6 border-2 border-black p-4 bg-black text-white">
            <p className="text-sm font-bold">{message}</p>
            <small className="text-xs uppercase tracking-wider opacity-80">
              Check your console (dev mode) or email for the magic link
            </small>
          </div>
        )}

        {error && (
          <div className="mt-6 border-2 border-black p-4 bg-black text-white">
            <p className="text-sm font-bold">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
};
