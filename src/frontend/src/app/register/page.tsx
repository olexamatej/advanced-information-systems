"use client";

import { useState } from "react";
import Link from "next/link";
import { BookMarked, Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Registration logic would go here
    console.log("Register attempt:", { name, surname, email, password });
  };

  return (
    <main className="min-h-[calc(100vh-5rem)] flex items-center justify-center bg-[#F9F8F4] px-6 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#2D3A31] flex items-center justify-center">
            <BookMarked className="w-8 h-8 text-white" strokeWidth={1.5} />
          </div>
          <h1 className="font-[family-name:var(--font-heading)] text-3xl font-semibold text-[#2D3A31] mb-2">
            Create Account
          </h1>
          <p className="text-[#A89F91]">
            Join the library and start exploring
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#E6E2DA]">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-[#2D3A31] mb-2"
              >
                First Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John"
                className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] bg-[#F9F8F4] text-[#2D3A31] placeholder-[#A89F91] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all duration-300"
                required
              />
            </div>

            <div>
              <label
                htmlFor="surname"
                className="block text-sm font-medium text-[#2D3A31] mb-2"
              >
                Last Name
              </label>
              <input
                id="surname"
                type="text"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                placeholder="Doe"
                className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] bg-[#F9F8F4] text-[#2D3A31] placeholder-[#A89F91] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all duration-300"
                required
              />
            </div>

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
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] bg-[#F9F8F4] text-[#2D3A31] placeholder-[#A89F91] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all duration-300"
                required
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[#2D3A31] mb-2"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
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

            <button
              type="submit"
              className="w-full px-6 py-3 bg-[#2D3A31] text-white rounded-full text-sm tracking-widest uppercase font-medium hover:bg-[#8C9A84] transition-all duration-300 hover:shadow-lg"
            >
              Create Account
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#E6E2DA] text-center">
            <p className="text-sm text-[#A89F91]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-[#8C9A84] hover:text-[#2D3A31] font-medium transition-colors duration-300"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>

        {/* Demo Notice */}
        <p className="text-center text-xs text-[#A89F91] mt-6">
          This is a demo application. No real account will be created.
        </p>
      </div>
    </main>
  );
}
