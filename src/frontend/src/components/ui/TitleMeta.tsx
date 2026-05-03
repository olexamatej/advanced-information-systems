"use client";

import { Calendar, FileText, User } from "lucide-react";

interface TitleLike {
  authors: Array<{ name: string; surname: string }>;
  publicationDate: string;
  pages: number;
}

interface TitleMetaProps {
  title: TitleLike;
  showPages?: boolean;
  showDate?: boolean;
  showAuthors?: boolean;
  compact?: boolean;
  className?: string;
}

function formatPublicationDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function TitleMeta({
  title,
  showPages = true,
  showDate = true,
  showAuthors = true,
  compact = false,
  className = "",
}: TitleMetaProps) {
  const authorNames = title.authors
    .map((a) => `${a.name} ${a.surname}`)
    .join(", ");
  const publicationDate = formatPublicationDate(title.publicationDate);

  if (compact) {
    return (
      <div className={`flex flex-wrap items-center gap-3 text-xs text-[#A89F91] ${className}`}>
        {showAuthors && (
          <span className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-[#8C9A84]" strokeWidth={1.5} />
            {authorNames}
          </span>
        )}
        {showDate && (
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#8C9A84]" strokeWidth={1.5} />
            {publicationDate}
          </span>
        )}
        {showPages && (
          <span className="flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#8C9A84]" strokeWidth={1.5} />
            {title.pages} pages
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`space-y-2 text-xs text-[#A89F91] ${className}`}>
      {showAuthors && (
        <div className="flex items-center gap-2">
          <User className="w-3.5 h-3.5 text-[#8C9A84]" strokeWidth={1.5} />
          <span className="truncate">{authorNames}</span>
        </div>
      )}
      {showDate && (
        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-[#8C9A84]" strokeWidth={1.5} />
          <span>{publicationDate}</span>
        </div>
      )}
      {showPages && (
        <div className="flex items-center gap-2">
          <FileText className="w-3.5 h-3.5 text-[#8C9A84]" strokeWidth={1.5} />
          <span>{title.pages} pages</span>
        </div>
      )}
    </div>
  );
}
