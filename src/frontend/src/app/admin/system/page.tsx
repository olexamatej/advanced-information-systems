"use client";

import { useEffect, useState } from "react";
import { apiGet, apiPost, apiPut, apiDelete } from "@/lib/api/fetch";
import { Settings, Shield, Database, Users, BookOpen, Save, CheckCircle, Download, Upload, Clock, Plus, Trash2, Edit, Lock, Mail, Bell } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { ModalForm } from "@/components/ui/Modal";

interface AuthorDto {
  id: string;
  name: string;
  surname: string;
}

interface SystemSettings {
  libraryName: string;
  maxBorrows: number;
  loanDuration: number;
  finePerDay: number;
  emailNotifications: boolean;
  autoBanAfterFines: boolean;
  autoBanThreshold: number;
}

export default function SystemSettingsPage() {
  const [authors, setAuthors] = useState<AuthorDto[]>([]);
  const [authorsLoading, setAuthorsLoading] = useState(true);
  const [authorsError, setAuthorsError] = useState<string | null>(null);
  const [isAuthorModalOpen, setIsAuthorModalOpen] = useState(false);
  const [selectedAuthor, setSelectedAuthor] = useState<{ id: string; name: string; surname: string } | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [settings, setSettings] = useState<SystemSettings>({
    libraryName: "Liblexa",
    maxBorrows: 5,
    loanDuration: 30,
    finePerDay: 1.0,
    emailNotifications: true,
    autoBanAfterFines: true,
    autoBanThreshold: 50.0,
  });

  const fetchAuthors = async () => {
    try {
      setAuthorsLoading(true);
      const params = new URLSearchParams();
      params.set("page", "1");
      params.set("pageSize", "1000");
      const data = await apiGet<AuthorDto[]>(`/api/authors?${params.toString()}`);
      setAuthors(Array.isArray(data) ? data : []);
      setAuthorsError(null);
    } catch (err) {
      setAuthorsError(err instanceof Error ? err.message : "Failed to load authors");
    } finally {
      setAuthorsLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = () => {
    setSaveStatus("saving");
    setTimeout(() => {
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    }, 800);
  };

  const handleSaveAuthor = async (name: string, surname: string) => {
    try {
      if (selectedAuthor) {
        await apiPut<AuthorDto>(`/api/authors/${selectedAuthor.id}`, { name, surname });
      } else {
        await apiPost<AuthorDto>("/api/authors", { name, surname });
      }
      setSelectedAuthor(null);
      setIsAuthorModalOpen(false);
      await fetchAuthors();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save author");
    }
  };

  const handleDeleteAuthor = async (id: string) => {
    if (!confirm("Are you sure you want to delete this author?")) return;
    try {
      await apiDelete(`/api/authors/${id}`);
      await fetchAuthors();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete author");
    }
  };

  return (
    <main className="min-h-screen bg-[#F9F8F4]">
      <PageHero backHref="/admin" backLabel="Back to Dashboard" title="System Settings" description="Configure library settings, manage authors, and system maintenance" badge={{ icon: Shield, text: "Admin", variant: "admin" }}>
        <button onClick={handleSave} disabled={saveStatus === "saving"} className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${saveStatus === "saved" ? "bg-green-500 text-white" : "bg-[#8C9A84] text-white hover:bg-[#7A8A74]"}`}>
          {saveStatus === "saved" ? <><CheckCircle className="w-5 h-5" strokeWidth={1.5} /><span>Saved!</span></> : saveStatus === "saving" ? <><Clock className="w-5 h-5 animate-spin" strokeWidth={1.5} /><span>Saving...</span></> : <><Save className="w-5 h-5" strokeWidth={1.5} /><span>Save Settings</span></>}
        </button>
      </PageHero>

      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#8C9A84]/10 flex items-center justify-center">
                  <Settings className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-[family-name:var(--font-heading)] font-semibold text-[#2D3A31]">General Settings</h3>
                  <p className="text-sm text-[#A89F91]">Basic library configuration</p>
                </div>
              </div>
              <input type="text" value={settings.libraryName} onChange={(e) => setSettings({ ...settings, libraryName: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50" />
            </div>

            <div className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#8C9A84]/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-[family-name:var(--font-heading)] font-semibold text-[#2D3A31]">Borrowing Rules</h3>
                  <p className="text-sm text-[#A89F91]">Configure borrowing limits and loan durations</p>
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div><label className="block text-sm font-medium text-[#2D3A31] mb-2">Max Borrows</label><input type="number" min={1} max={20} value={settings.maxBorrows} onChange={(e) => setSettings({ ...settings, maxBorrows: parseInt(e.target.value) })} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50" /></div>
                <div><label className="block text-sm font-medium text-[#2D3A31] mb-2">Loan Duration (days)</label><input type="number" min={7} max={90} value={settings.loanDuration} onChange={(e) => setSettings({ ...settings, loanDuration: parseInt(e.target.value) })} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50" /></div>
                <div><label className="block text-sm font-medium text-[#2D3A31] mb-2">Fine Per Day ($)</label><input type="number" step="0.5" min="0" max="10" value={settings.finePerDay} onChange={(e) => setSettings({ ...settings, finePerDay: parseFloat(e.target.value) })} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50" /></div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#8C9A84]/10 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-[family-name:var(--font-heading)] font-semibold text-[#2D3A31]">Notifications</h3>
                  <p className="text-sm text-[#A89F91]">Configure user notification preferences</p>
                </div>
              </div>
              <label className="flex items-center gap-3 p-4 bg-[#F9F8F4] rounded-xl cursor-pointer hover:bg-[#F0EDE8] transition-colors">
                <input type="checkbox" checked={settings.emailNotifications} onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })} className="w-5 h-5 rounded border-[#E6E2DA] text-[#8C9A84]" />
                <div className="flex-1"><p className="font-medium text-[#2D3A31]">Email Notifications</p><p className="text-sm text-[#A89F91]">Send due date and fine notifications via email</p></div>
                <Mail className="w-5 h-5 text-[#A89F91]" strokeWidth={1.5} />
              </label>
            </div>

            <div className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#8C9A84]/10 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-[family-name:var(--font-heading)] font-semibold text-[#2D3A31]">Account Restrictions</h3>
                  <p className="text-sm text-[#A89F91]">Automatic account suspension settings</p>
                </div>
              </div>
              <label className="flex items-center gap-3 p-4 bg-[#F9F8F4] rounded-xl cursor-pointer hover:bg-[#F0EDE8] transition-colors mb-4">
                <input type="checkbox" checked={settings.autoBanAfterFines} onChange={(e) => setSettings({ ...settings, autoBanAfterFines: e.target.checked })} className="w-5 h-5 rounded border-[#E6E2DA] text-[#8C9A84]" />
                <div className="flex-1"><p className="font-medium text-[#2D3A31]">Auto-Ban After Unpaid Fines</p><p className="text-sm text-[#A89F91]">Automatically ban users who exceed fine threshold</p></div>
              </label>
              {settings.autoBanAfterFines && <input type="number" step="5" min="10" max="200" value={settings.autoBanThreshold} onChange={(e) => setSettings({ ...settings, autoBanThreshold: parseFloat(e.target.value) })} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50" />}
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#8C9A84]/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-[family-name:var(--font-heading)] font-semibold text-[#2D3A31]">Authors</h3>
                    <p className="text-sm text-[#A89F91]">{authors.length} authors</p>
                  </div>
                </div>
                <button onClick={() => { setSelectedAuthor(null); setIsAuthorModalOpen(true); }} className="p-2 bg-[#2D3A31] text-white rounded-full hover:bg-[#8C9A84] transition-colors"><Plus className="w-4 h-4" strokeWidth={1.5} /></button>
              </div>
              {authorsLoading && <div className="text-sm text-[#A89F91]">Loading authors...</div>}
              {authorsError && <div className="text-sm text-[#C27B66]">{authorsError}</div>}
              {!authorsLoading && !authorsError && (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {authors.map((author) => (
                    <div key={author.id} className="flex items-center justify-between p-3 bg-[#F9F8F4] rounded-xl">
                      <span className="text-sm text-[#2D3A31]">{author.name} {author.surname}</span>
                      <div className="flex items-center gap-1">
                        <button onClick={() => { setSelectedAuthor(author); setIsAuthorModalOpen(true); }} className="p-1.5 text-[#8C9A84] hover:bg-[#8C9A84]/10 rounded-full transition-colors"><Edit className="w-4 h-4" strokeWidth={1.5} /></button>
                        <button onClick={() => handleDeleteAuthor(author.id)} className="p-1.5 text-[#C27B66] hover:bg-[#C27B66]/10 rounded-full transition-colors"><Trash2 className="w-4 h-4" strokeWidth={1.5} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-[#E6E2DA] p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#8C9A84]/10 flex items-center justify-center">
                  <Database className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-[family-name:var(--font-heading)] font-semibold text-[#2D3A31]">Data Management</h3>
                  <p className="text-sm text-[#A89F91]">Backup and restore</p>
                </div>
              </div>
              <div className="space-y-3">
                <button className="w-full flex items-center gap-3 p-4 bg-[#F9F8F4] rounded-xl hover:bg-[#F0EDE8] transition-colors text-left">
                  <Download className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                  <div className="flex-1"><p className="font-medium text-[#2D3A31]">Export Data</p><p className="text-xs text-[#A89F91]">Download JSON backup</p></div>
                </button>
                <button className="w-full flex items-center gap-3 p-4 bg-[#F9F8F4] rounded-xl hover:bg-[#F0EDE8] transition-colors text-left">
                  <Upload className="w-5 h-5 text-[#8C9A84]" strokeWidth={1.5} />
                  <div className="flex-1"><p className="font-medium text-[#2D3A31]">Import Data</p><p className="text-xs text-[#A89F91]">Restore from backup</p></div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AuthorModal isOpen={isAuthorModalOpen} onClose={() => setIsAuthorModalOpen(false)} onSave={handleSaveAuthor} author={selectedAuthor} />
    </main>
  );
}

function AuthorModal({ isOpen, onClose, onSave, author }: { isOpen: boolean; onClose: () => void; onSave: (name: string, surname: string) => void; author: { id: string; name: string; surname: string } | null }) {
  const [name, setName] = useState(author?.name || "");
  const [surname, setSurname] = useState(author?.surname || "");
  if (!isOpen) return null;
  return (
    <ModalForm isOpen={isOpen} onClose={onClose} title={author ? "Edit Author" : "Add Author"} onSubmit={(e) => { e.preventDefault(); onSave(name, surname); }} submitLabel={author ? "Save Changes" : "Add Author"}>
      <input type="text" placeholder="First Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50" required />
      <input type="text" placeholder="Last Name" value={surname} onChange={(e) => setSurname(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50" required />
    </ModalForm>
  );
}
