"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookMarked, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setEmail(params.get("email") ?? "");
    setToken(params.get("token") ?? "");
  }, []);

  const hasValidParams = email.length > 0 && token.length > 0;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!hasValidParams) {
      setError("This reset link is invalid or incomplete.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await api.post(apiEndpoints.auth.resetPassword, {
        email,
        token,
        newPassword,
      });
      setSuccess(true);
      setTimeout(() => router.push("/login"), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-5rem)] flex items-center justify-center bg-[#F9F8F4] px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#2D3A31] flex items-center justify-center">
            {success ? (
              <ShieldCheck className="w-8 h-8 text-white" strokeWidth={1.5} />
            ) : (
              <BookMarked className="w-8 h-8 text-white" strokeWidth={1.5} />
            )}
          </div>
          <h1 className="font-[family-name:var(--font-heading)] text-3xl font-semibold text-[#2D3A31] mb-2">
            Reset Password
          </h1>
          <p className="text-[#A89F91]">
            {success
              ? "Your password has been updated. Redirecting you to sign in."
              : "Choose a new password for your account."}
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#E6E2DA]">
          {error && (
            <div className="mb-6 px-4 py-3 rounded-xl bg-[#C27B66]/10 border border-[#C27B66]/30 text-[#C27B66] text-sm">
              {error}
            </div>
          )}

          {!hasValidParams && !success && (
            <div className="mb-6 rounded-2xl border border-[#C27B66]/30 bg-[#C27B66]/10 px-5 py-4 text-sm text-[#8C4F3A]">
              The link is missing the required reset data. Please request a new password reset email.
            </div>
          )}

          {success ? (
            <Link
              href="/login"
              className="w-full inline-flex items-center justify-center px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300 hover:shadow-lg"
            >
              Go To Sign In
            </Link>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-[#2D3A31] mb-2"
                >
                  Account Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  readOnly
                  className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] bg-[#EEE9DF] text-[#6F685C]"
                />
              </div>

              <div>
                <label
                  htmlFor="newPassword"
                  className="block text-sm font-medium text-[#2D3A31] mb-2"
                >
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="newPassword"
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    placeholder="Create a new password"
                    className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] bg-[#F9F8F4] text-[#2D3A31] placeholder-[#A89F91] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all duration-300 pr-12"
                    required
                    minLength={8}
                    disabled={loading || !hasValidParams}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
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

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-[#2D3A31] mb-2"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Repeat the new password"
                    className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] bg-[#F9F8F4] text-[#2D3A31] placeholder-[#A89F91] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all duration-300 pr-12"
                    required
                    minLength={8}
                    disabled={loading || !hasValidParams}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A89F91] hover:text-[#2D3A31] transition-colors duration-300"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-5 h-5" strokeWidth={1.5} />
                    ) : (
                      <Eye className="w-5 h-5" strokeWidth={1.5} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !hasValidParams}
                className="w-full px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  "Save New Password"
                )}
              </button>
            </form>
          )}

          <div className="mt-8 pt-6 border-t border-[#E6E2DA] text-center">
            <Link
              href="/forgot-password"
              className="text-sm text-[#8C9A84] hover:text-[#2D3A31] font-medium transition-colors duration-300"
            >
              Request a new reset link
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
