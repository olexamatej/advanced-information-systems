"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookMarked, Menu, X } from "lucide-react";
import { useState } from "react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/catalog", label: "Collection" },
  { href: "/account", label: "Account" },
];

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === href;
    return pathname.startsWith(href);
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
              Botanical <em className="not-italic font-normal text-[#8C9A84]">Library</em>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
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
            <Link
              href="/login"
              className="px-6 py-2.5 rounded-full bg-[#2D3A31] text-white text-sm tracking-widest uppercase font-medium transition-all duration-300 hover:bg-[#8C9A84] hover:shadow-lg"
            >
              Sign In
            </Link>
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
            {navLinks.map((link) => (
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
            <div className="mt-4 pt-4 border-t border-[#E6E2DA]">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center py-3 rounded-full bg-[#2D3A31] text-white text-sm tracking-widest uppercase font-medium"
              >
                Sign In
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
