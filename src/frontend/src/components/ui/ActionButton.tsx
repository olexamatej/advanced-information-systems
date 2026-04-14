"use client";

import { LucideIcon } from "lucide-react";

interface ActionButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "primary" | "secondary" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
  icon?: LucideIcon;
  iconPosition?: "left" | "right";
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  type?: "button" | "submit";
}

const variantClasses = {
  primary:
    "bg-[#2D3A31] text-white hover:bg-[#8C9A84] hover:shadow-lg",
  secondary:
    "bg-[#8C9A84] text-white hover:bg-[#7A8A72] hover:shadow-lg hover:shadow-[#8C9A84]/20",
  danger:
    "bg-[#C27B66] text-white hover:bg-[#B06A55] hover:shadow-lg hover:shadow-[#C27B66]/20",
  outline:
    "border border-white/20 text-white/70 hover:bg-white/10",
};

const sizeClasses = {
  sm: "px-4 py-2 text-xs",
  md: "px-6 py-3 text-sm",
  lg: "px-8 py-4 text-sm",
};

export default function ActionButton({
  children,
  onClick,
  href,
  variant = "primary",
  size = "md",
  icon: Icon,
  iconPosition = "right",
  disabled = false,
  loading = false,
  className = "",
  type = "button",
}: ActionButtonProps) {
  const baseClasses =
    "rounded-full font-medium tracking-widest uppercase transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2";
  const classes = `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`;

  const content = (
    <>
      {loading && (
        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      )}
      {Icon && iconPosition === "left" && !loading && (
        <Icon className="w-4 h-4" strokeWidth={1.5} />
      )}
      <span>{children}</span>
      {Icon && iconPosition === "right" && (
        <Icon
          className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
          strokeWidth={1.5}
        />
      )}
    </>
  );

  if (href) {
    return (
      <a href={href} className={`group ${classes}`}>
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`group ${classes}`}
    >
      {content}
    </button>
  );
}
