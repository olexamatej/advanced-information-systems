"use client";

import { useEffect, useMemo, useState } from "react";
import { Edit, Plus, Search, Trash2, Users } from "lucide-react";
import { Modal, ModalForm } from "@/components/ui/Modal";
import { AuthorDto } from "./types";

interface AuthorDraft {
  id?: string;
  name: string;
  surname: string;
}

interface AuthorManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  authors: AuthorDto[];
  onSave: (author: AuthorDraft) => Promise<void>;
  onDelete: (author: AuthorDto) => Promise<void>;
}

const emptyDraft: AuthorDraft = {
  name: "",
  surname: "",
};

export function AuthorManagementModal({
  isOpen,
  onClose,
  authors,
  onSave,
  onDelete,
}: AuthorManagementModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [draft, setDraft] = useState<AuthorDraft>(emptyDraft);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery("");
      setIsFormOpen(false);
      setDraft(emptyDraft);
      setSaving(false);
    }
  }, [isOpen]);

  const filteredAuthors = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const sortedAuthors = [...authors].sort((left, right) =>
      `${left.name} ${left.surname}`.localeCompare(`${right.name} ${right.surname}`)
    );

    if (!normalizedQuery) {
      return sortedAuthors;
    }

    return sortedAuthors.filter((author) =>
      `${author.name} ${author.surname}`.toLowerCase().includes(normalizedQuery)
    );
  }, [authors, searchQuery]);

  const openCreateForm = () => {
    setDraft(emptyDraft);
    setIsFormOpen(true);
  };

  const openEditForm = (author: AuthorDto) => {
    setDraft(author);
    setIsFormOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);

    try {
      await onSave({
        id: draft.id,
        name: draft.name.trim(),
        surname: draft.surname.trim(),
      });
      setIsFormOpen(false);
      setDraft(emptyDraft);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to save author");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (author: AuthorDto) => {
    if (!confirm(`Delete author ${author.name} ${author.surname}?`)) {
      return;
    }

    try {
      await onDelete(author);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to delete author");
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Manage Authors" size="xl">
        <div className="p-6 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-[#2D3A31]">
                Keep authors up to date directly from the employee books section.
              </p>
              <p className="text-sm text-[#A89F91]">
                {authors.length} total authors available for book and magazine forms.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2D3A31] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#8C9A84]"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              Add Author
            </button>
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A89F91]"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search authors by first or last name..."
              className="w-full rounded-xl border border-[#E6E2DA] py-3 pl-11 pr-4 text-sm text-[#2D3A31] transition-all focus:border-[#8C9A84] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
            />
          </div>

          {filteredAuthors.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E6E2DA] bg-[#F9F8F4] px-6 py-10 text-center">
              <Users className="mx-auto mb-3 h-8 w-8 text-[#A89F91]" strokeWidth={1.5} />
              <p className="font-medium text-[#2D3A31]">No authors found</p>
              <p className="mt-1 text-sm text-[#A89F91]">
                Try a different name or add a brand new author.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAuthors.map((author) => (
                <div
                  key={author.id}
                  className="flex items-center justify-between rounded-2xl border border-[#E6E2DA] bg-[#F9F8F4] px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-[#2D3A31]">
                      {author.name} {author.surname}
                    </p>
                    <p className="text-xs uppercase tracking-[0.18em] text-[#A89F91]">
                      Author
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditForm(author)}
                      className="rounded-full p-2 text-[#8C9A84] transition-colors hover:bg-[#8C9A84]/10"
                      title="Edit author"
                    >
                      <Edit className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(author)}
                      className="rounded-full p-2 text-[#C27B66] transition-colors hover:bg-[#C27B66]/10"
                      title="Delete author"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      <ModalForm
        isOpen={isFormOpen}
        onClose={() => {
          if (saving) {
            return;
          }

          setIsFormOpen(false);
          setDraft(emptyDraft);
        }}
        title={draft.id ? "Edit Author" : "Add Author"}
        onSubmit={handleSubmit}
        submitLabel={saving ? "Saving..." : draft.id ? "Save Changes" : "Add Author"}
      >
        <div>
          <label className="mb-2 block text-sm font-medium text-[#2D3A31]">
            First name
          </label>
          <input
            type="text"
            value={draft.name}
            onChange={(event) =>
              setDraft((current) => ({ ...current, name: event.target.value }))
            }
            className="w-full rounded-xl border border-[#E6E2DA] px-4 py-3 text-sm text-[#2D3A31] transition-all focus:border-[#8C9A84] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
            placeholder="Enter first name"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-[#2D3A31]">
            Last name
          </label>
          <input
            type="text"
            value={draft.surname}
            onChange={(event) =>
              setDraft((current) => ({ ...current, surname: event.target.value }))
            }
            className="w-full rounded-xl border border-[#E6E2DA] px-4 py-3 text-sm text-[#2D3A31] transition-all focus:border-[#8C9A84] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50"
            placeholder="Enter last name"
            required
          />
        </div>
      </ModalForm>
    </>
  );
}
