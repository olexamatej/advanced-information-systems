"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookMarked, Menu, X, User, Briefcase, Shield, LogOut } from "lucide-react";
import { useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/catalog", label: "Collection" },
  { href: "/account", label: "Account" },
];

const employeeNavLinks = [
  { href: "/employee", label: "Borrows" },
  { href: "/employee/books", label: "Books" },
  { href: "/employee/users", label: "Users" },
  { href: "/employee/fees", label: "Fees" },
  { href: "/employee/statistics", label: "Statistics" },
];

const adminNavLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/users", label: "User Management" },
  { href: "/admin/system", label: "System" },
];

type ViewMode = "customer" | "employee" | "admin";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("customer");

  const availableViewModes = useMemo<ViewMode[]>(() => {
    if (user?.roles.includes("Admin")) {
      return ["customer", "employee", "admin"];
    }

    if (user?.roles.includes("Employee")) {
      return ["customer", "employee"];
    }

    return ["customer"];
  }, [user]);

  const canUseAdminView = availableViewModes.includes("admin");
  const canUseEmployeeView = availableViewModes.includes("employee");
  const canSwitchViewModes = availableViewModes.length > 1;
  const effectiveViewMode = availableViewModes.includes(viewMode) ? viewMode : "customer";

  const getNavLinks = () => {
    switch (effectiveViewMode) {
      case "admin":
        return adminNavLinks;
      case "employee":
        return employeeNavLinks;
      default:
        return navLinks;
    }
  };

  const currentNavLinks = getNavLinks();
  const activeHref = currentNavLinks
    .filter((link) => {
      if (link.href === "/") return pathname === link.href;
      return pathname === link.href || pathname.startsWith(`${link.href}/`);
    })
    .sort((first, second) => second.href.length - first.href.length)[0]?.href;

  const isActive = (href: string) => activeHref === href;

  const getViewIcon = () => {
    switch (effectiveViewMode) {
      case "admin":
        return <Shield className="w-4 h-4" />;
      case "employee":
        return <Briefcase className="w-4 h-4" />;
      default:
        return <User className="w-4 h-4" />;
    }
  };

  const cycleViewMode = () => {
    setViewMode((current) => {
      const currentIndex = availableViewModes.indexOf(
        availableViewModes.includes(current) ? current : "customer"
      );
      const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % availableViewModes.length;
      return availableViewModes[nextIndex];
    });
  };

  const getViewLabel = () => {
    return effectiveViewMode.charAt(0).toUpperCase() + effectiveViewMode.slice(1);
  };

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F9F8F4]/80 backdrop-blur-md border-b border-[#E6E2DA]">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-full bg-[#2D3A31] flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
              <BookMarked className="w-5 h-5 text-white" strokeWidth={1.5} />
            </div>
            <span className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[#2D3A31] tracking-tight">
              Lib<em className="not-italic font-normal text-[#8C9A84]">lexa</em>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {currentNavLinks.map((link) => (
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

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-4">
            {/* View Switcher Button */}
            <button
              onClick={cycleViewMode}
              disabled={!canSwitchViewModes}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                effectiveViewMode === "admin"
                  ? canSwitchViewModes
                    ? "bg-[#C27B66]/20 text-[#C27B66] hover:bg-[#C27B66]/30"
                    : "bg-[#C27B66]/20 text-[#C27B66]"
                  : effectiveViewMode === "employee"
                  ? canSwitchViewModes
                    ? "bg-[#8C9A84]/20 text-[#2D3A31] hover:bg-[#8C9A84]/40"
                    : "bg-[#8C9A84]/20 text-[#2D3A31]"
                  : canSwitchViewModes
                  ? "bg-[#DCCFC2]/50 text-[#2D3A31] hover:bg-[#DCCFC2]"
                  : "bg-[#DCCFC2]/50 text-[#2D3A31]"
              } ${canSwitchViewModes ? "" : "cursor-default"}`}
              title={canSwitchViewModes ? "Click to switch view mode" : "Your role cannot switch view mode"}
            >
              {getViewIcon()}
              <span>{getViewLabel()}</span>
            </button>
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-[#2D3A31]">
                  {user.name} {user.surname}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E6E2DA] text-sm text-[#A89F91] hover:text-[#C27B66] hover:border-[#C27B66] transition-all duration-300"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.5} />
                  Logout
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="px-6 py-2.5 rounded-full bg-[#2D3A31] text-white text-sm tracking-widest uppercase font-medium transition-all duration-300 hover:bg-[#8C9A84] hover:shadow-lg"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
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

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-[#F9F8F4] border-b border-[#E6E2DA] shadow-lg animate-in slide-in-from-top-2 duration-300">
          <nav className="flex flex-col py-6 px-6 gap-2">
            {currentNavLinks.map((link) => (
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
                {link.label}
              </Link>
            ))}
            <div className="mt-4 pt-4 border-t border-[#E6E2DA] flex flex-col gap-2">
              {/* View Switcher Buttons - Mobile */}
              <div className="text-sm text-[#A89F91] uppercase tracking-wider px-2 mb-1">
                Switch View
              </div>
              <button
                onClick={() => {
                  setViewMode("customer");
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2 py-3 px-4 rounded-2xl font-medium transition-colors ${
                  effectiveViewMode === "customer"
                    ? "bg-[#2D3A31] text-white"
                    : "bg-[#DCCFC2]/50 text-[#2D3A31]"
                }`}
              >
                <User className="w-4 h-4" />
                <span>Customer</span>
              </button>
              {canUseEmployeeView && (
                <button
                  onClick={() => {
                    setViewMode("employee");
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 py-3 px-4 rounded-2xl font-medium transition-colors ${
                    effectiveViewMode === "employee"
                      ? "bg-[#8C9A84] text-white"
                      : "bg-[#8C9A84]/20 text-[#2D3A31]"
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Employee</span>
                </button>
              )}
              {canUseAdminView && (
                <button
                  onClick={() => {
                    setViewMode("admin");
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 py-3 px-4 rounded-2xl font-medium transition-colors ${
                    effectiveViewMode === "admin"
                      ? "bg-[#C27B66] text-white"
                      : "bg-[#C27B66]/20 text-[#2D3A31]"
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  <span>Admin</span>
                </button>
              )}
              {user ? (
                <div className="flex flex-col gap-2 mt-2">
                  <span className="text-center text-sm text-[#2D3A31] py-2">
                    {user.name} {user.surname}
                  </span>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-full border border-[#E6E2DA] text-sm text-[#A89F91] hover:text-[#C27B66] hover:border-[#C27B66] transition-all duration-300"
                  >
                    <LogOut className="w-4 h-4" strokeWidth={1.5} />
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full text-center py-3 rounded-full bg-[#2D3A31] text-white text-sm tracking-widest uppercase font-medium mt-2"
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
