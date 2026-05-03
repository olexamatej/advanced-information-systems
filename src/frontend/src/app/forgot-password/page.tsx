"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookMarked, Loader2, MailCheck } from "lucide-react";
import { api } from "@/lib/api/client";
import { apiEndpoints } from "@/lib/api/endpoints";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await api.post(apiEndpoints.auth.forgotPassword, { email });
      setSubmitted(true);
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
            {submitted ? (
              <MailCheck className="w-8 h-8 text-white" strokeWidth={1.5} />
            ) : (
              <BookMarked className="w-8 h-8 text-white" strokeWidth={1.5} />
            )}
          </div>
          <h1 className="font-[family-name:var(--font-heading)] text-3xl font-semibold text-[#2D3A31] mb-2">
            Forgot Password
          </h1>
          <p className="text-[#A89F91]">
            {submitted
              ? "If the account exists, we have sent a temporary reset link."
              : "Enter your email and we will send you a password reset link."}
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#E6E2DA]">
          {error && (
            <div className="mb-6 px-4 py-3 rounded-xl bg-[#C27B66]/10 border border-[#C27B66]/30 text-[#C27B66] text-sm">
              {error}
            </div>
          )}

          {submitted ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#D9E0D2] bg-[#8C9A84]/10 px-5 py-4 text-sm text-[#425045]">
                For security reasons the message is always the same. If the email
                belongs to an account, the reset link is on its way.
              </div>
              <Link
                href="/login"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300 hover:shadow-lg"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                Back To Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-[#2D3A31] mb-2"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] bg-[#F9F8F4] text-[#2D3A31] placeholder-[#A89F91] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all duration-300"
                  required
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending Link...
                  </>
                ) : (
                  "Send Reset Link"
                )}
              </button>
            </form>
          )}

          <div className="mt-8 pt-6 border-t border-[#E6E2DA] text-center">
            <Link
              href="/login"
              className="text-sm text-[#8C9A84] hover:text-[#2D3A31] font-medium transition-colors duration-300"
            >
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
