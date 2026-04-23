"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookMarked, Menu, X, User, Briefcase, Shield, LogOut } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";

const customerNavLinks = [
  { href: "/", label: "Home" },
  { href: "/catalog", label: "Collection" },
  { href: "/account", label: "Account" },
];

const employeeNavLinks = [
  { href: "/employee", label: "Borrows" },
  { href: "/employee/books", label: "Books" },
  { href: "/employee/users", label: "Users" },
  { href: "/employee/statistics", label: "Statistics" },
];

const adminNavLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/fees", label: "Fee Override" },
  { href: "/admin/system", label: "System" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdmin = user?.roles.includes("Admin") ?? false;
  const isEmployee = user?.roles.includes("Employee") ?? false;

  const getNavLinks = () => {
    if (isAdmin) return adminNavLinks;
    if (isEmployee) return employeeNavLinks;
    return customerNavLinks;
  };

  const getRoleIcon = () => {
    if (isAdmin) return <Shield className="w-4 h-4" />;
    if (isEmployee) return <Briefcase className="w-4 h-4" />;
    return <User className="w-4 h-4" />;
  };

  const getRoleLabel = () => {
    if (isAdmin) return "Admin";
    if (isEmployee) return "Employee";
    return "Customer";
  };

  const getRoleStyle = () => {
    if (isAdmin) return "bg-[#C27B66]/20 text-[#C27B66]";
    if (isEmployee) return "bg-[#8C9A84]/20 text-[#2D3A31]";
    return "bg-[#DCCFC2]/50 text-[#2D3A31]";
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === href;
    return pathname.startsWith(href);
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F9F8F4]/80 backdrop-blur-md border-b border-[#E6E2DA]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-full bg-[#2D3A31] flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
              <BookMarked className="w-5 h-5 text-white" strokeWidth={1.5} />
            </div>
            <span className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[#2D3A31] tracking-tight">
              Lib<em className="not-italic font-normal text-[#8C9A84]">lexa</em>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {getNavLinks().map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-2 text-sm tracking-widest uppercase transition-colors duration-300 ${
                  isActive(link.href)
                    ? "text-[#2D3A31] font-medium"
                    : "text-[#A89F91] hover:text-[#2D3A31]"
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute -bottom-1 left-0 right-0 h-px bg-[#8C9A84]" />
                )}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            {!loading && user && (
              <>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${getRoleStyle()}`}>
                  {getRoleIcon()}
                  <span className="max-w-[120px] truncate">{user.name} {user.surname}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 rounded-full border border-[#E6E2DA] text-sm text-[#A89F91] hover:text-[#2D3A31] hover:border-[#2D3A31] transition-all duration-300"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.5} />
                  Sign Out
                </button>
              </>
            )}
            {!loading && !user && (
              <Link
                href="/login"
                className="px-6 py-2.5 rounded-full bg-[#2D3A31] text-white text-sm tracking-widest uppercase font-medium transition-all duration-300 hover:bg-[#8C9A84] hover:shadow-lg"
              >
                Sign In
              </Link>
            )}
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-full bg-[#DCCFC2]/50 transition-colors duration-300 hover:bg-[#DCCFC2]"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5 text-[#2D3A31]" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5 text-[#2D3A31]" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-[#F9F8F4] border-b border-[#E6E2DA] shadow-lg animate-in slide-in-from-top-2 duration-300">
          <nav className="flex flex-col py-6 px-6 gap-2">
            {getNavLinks().map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`py-3 px-4 rounded-2xl text-base tracking-wide transition-colors duration-300 ${
                  isActive(link.href)
                    ? "bg-[#2D3A31] text-white"
                    : "text-[#2D3A31] hover:bg-[#DCCFC2]/50"
                }`}
              >
                {link.href === "/" ? "Home" : link.label}
              </Link>
            ))}
            <div className="mt-4 pt-4 border-t border-[#E6E2DA]">
              {user ? (
                <>
                  <div className={`flex items-center gap-2 px-4 py-3 rounded-2xl mb-2 text-sm font-medium ${getRoleStyle()}`}>
                    {getRoleIcon()}
                    <span>{user.name} {user.surname} · {getRoleLabel()}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 py-3 px-4 rounded-2xl text-[#A89F91] hover:bg-[#DCCFC2]/50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" strokeWidth={1.5} />
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full text-center py-3 rounded-full bg-[#2D3A31] text-white text-sm tracking-widest uppercase font-medium"
                >
                  Sign In
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
