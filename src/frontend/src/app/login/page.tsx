"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookMarked, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { ApiError } from "@/lib/api/client";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email, password, rememberMe);
      router.push("/");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.errors[0] ?? "Login failed.");
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-5rem)] flex items-center justify-center bg-[#F9F8F4] px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#2D3A31] flex items-center justify-center">
            <BookMarked className="w-8 h-8 text-white" strokeWidth={1.5} />
          </div>
          <h1 className="font-[family-name:var(--font-heading)] text-3xl font-semibold text-[#2D3A31] mb-2">
            Welcome Back
          </h1>
          <p className="text-[#A89F91]">Sign in to access your library account</p>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#E6E2DA]">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="px-4 py-3 rounded-xl bg-[#C27B66]/10 text-[#C27B66] text-sm">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#2D3A31] mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] bg-[#F9F8F4] text-[#2D3A31] placeholder-[#A89F91] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all duration-300"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#2D3A31] mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] bg-[#F9F8F4] text-[#2D3A31] placeholder-[#A89F91] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all duration-300 pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A89F91] hover:text-[#2D3A31] transition-colors duration-300"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" strokeWidth={1.5} />
                  ) : (
                    <Eye className="w-5 h-5" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-[#E6E2DA] text-[#8C9A84] focus:ring-[#8C9A84]/50"
                />
                <span className="text-[#A89F91]">Remember me</span>
              </label>
              <a href="#" className="text-[#8C9A84] hover:text-[#2D3A31] transition-colors duration-300">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
