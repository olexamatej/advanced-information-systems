"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import jsQR from "jsqr";
import { User, Book, Copy, Calendar, ChevronDown, ScanLine, AlertTriangle } from "lucide-react";
import { Modal, ModalForm } from "@/components/ui/Modal";

interface UserOption {
  id: string;
  name: string;
  surname: string;
  email: string;
  unpaidFines: number;
}

interface CopyOption {
  id: string;
  evidenceIdentifier: string;
  titleId: string;
  titleName: string | null;
  state: string;
  purchaseDate: string;
}

interface NewBorrowModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (userId: string, copyId: string, dueDate: string) => void;
  users: UserOption[];
  copies: CopyOption[];
}

interface TitleOption {
  id: string;
  titleName: string | null;
  availableCopies: number;
}

interface DetectedBarcode {
  rawValue?: string;
}

interface BarcodeDetectorInstance {
  detect: (source: ImageBitmapSource) => Promise<DetectedBarcode[]>;
}

interface BarcodeDetectorConstructor {
  new (options?: { formats?: string[] }): BarcodeDetectorInstance;
}

function formatUserLabel(user: UserOption) {
  return `${user.email} (${user.name} ${user.surname})`;
}

function formatTitleLabel(title: TitleOption) {
  return `${title.titleName} (${title.availableCopies} available)`;
}

function formatCopyLabel(copy: CopyOption) {
  return copy.evidenceIdentifier;
}

function AutocompleteField<T>({
  label,
  icon,
  value,
  placeholder,
  disabled = false,
  options,
  getOptionKey,
  getOptionLabel,
  onChange,
  onSelect,
  emptyMessage,
  wrapperClassName = "",
}: {
  label: string;
  icon: ReactNode;
  value: string;
  placeholder: string;
  disabled?: boolean;
  options: T[];
  getOptionKey: (option: T) => string;
  getOptionLabel: (option: T) => string;
  onChange: (value: string) => void;
  onSelect: (option: T) => void;
  emptyMessage: string;
  wrapperClassName?: string;
}) {
  const [isFocused, setIsFocused] = useState(false);
  const showDropdown = !disabled && isFocused;

  return (
    <div className={wrapperClassName}>
      <label className="block text-sm font-medium text-[#2D3A31] mb-2">{label}</label>
      <div className="relative">
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A89F91]">{icon}</div>
          <input
            type="text"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => {
              window.setTimeout(() => setIsFocused(false), 150);
            }}
            placeholder={placeholder}
            disabled={disabled}
            className="w-full pl-12 pr-12 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all disabled:bg-[#F3F0EA] disabled:text-[#A89F91] disabled:cursor-not-allowed"
            autoComplete="off"
            required
          />
          <ChevronDown
            className={`absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A89F91] transition-transform ${
              showDropdown ? "rotate-180" : ""
            }`}
            strokeWidth={1.5}
          />
        </div>

        {showDropdown && (
          <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-[#E6E2DA] bg-white shadow-xl">
            {options.length > 0 ? (
              <div className="max-h-60 overflow-y-auto py-2">
                {options.map((option) => (
                  <button
                    key={getOptionKey(option)}
                    type="button"
                    onMouseDown={(event) => {
                      event.preventDefault();
                      onSelect(option);
                      setIsFocused(false);
                    }}
                    className="w-full px-4 py-3 text-left text-sm text-[#2D3A31] hover:bg-[#F9F8F4] transition-colors"
                  >
                    {getOptionLabel(option)}
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-4 py-3 text-sm text-[#A89F91]">{emptyMessage}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function NewBorrowModal({ isOpen, onClose, onSubmit, users, copies }: NewBorrowModalProps) {
  const [selectedUserId, setSelectedUserId] = useState("");
  const [userQuery, setUserQuery] = useState("");
  const [selectedTitleId, setSelectedTitleId] = useState("");
  const [titleQuery, setTitleQuery] = useState("");
  const [selectedCopyId, setSelectedCopyId] = useState("");
  const [copyQuery, setCopyQuery] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [scannerStatus, setScannerStatus] = useState("Preparing camera...");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scanIntervalRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const defaultDueDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 30);
    return date.toISOString().split("T")[0];
  }, []);

  const availableCopies = useMemo(() => copies.filter((copy) => copy.state === "Available"), [copies]);

  const titleOptions = useMemo<TitleOption[]>(() => {
    const titleMap = new Map<string, TitleOption>();

    for (const copy of availableCopies) {
      const existing = titleMap.get(copy.titleId);
      if (existing) {
        existing.availableCopies += 1;
      } else {
        titleMap.set(copy.titleId, {
          id: copy.titleId,
          titleName: copy.titleName,
          availableCopies: 1,
        });
      }
    }

    return [...titleMap.values()].sort((a, b) => (a.titleName ?? "").localeCompare(b.titleName ?? ""));
  }, [availableCopies]);

  const filteredUsers = useMemo(() => {
    const normalizedQuery = userQuery.trim().toLowerCase();
    return users
      .filter((user) => normalizedQuery === "" || formatUserLabel(user).toLowerCase().includes(normalizedQuery))
      .slice(0, 8);
  }, [users, userQuery]);

  const filteredTitles = useMemo(() => {
    const normalizedQuery = titleQuery.trim().toLowerCase();
    return titleOptions
      .filter((title) => normalizedQuery === "" || title.titleName?.toLowerCase().includes(normalizedQuery))
      .slice(0, 8);
  }, [titleOptions, titleQuery]);

  const copiesForSelectedTitle = useMemo(
    () => (selectedTitleId ? availableCopies.filter((copy) => copy.titleId === selectedTitleId) : availableCopies),
    [availableCopies, selectedTitleId],
  );

  const filteredCopies = useMemo(() => {
    const normalizedQuery = copyQuery.trim().toLowerCase();
    return copiesForSelectedTitle
      .filter(
        (copy) =>
          normalizedQuery === "" ||
          formatCopyLabel(copy).toLowerCase().includes(normalizedQuery),
      )
      .slice(0, 8);
  }, [copiesForSelectedTitle, copyQuery]);

  const selectedUser = useMemo(
    () => users.find((user) => user.id === selectedUserId) ?? null,
    [users, selectedUserId],
  );

  const findMatchingCopy = (query: string) => {
    const normalizedQuery = query.trim().toLowerCase();
    if (normalizedQuery === "") return null;

    return availableCopies.find((copy) => {
      const normalizedIdentifier = formatCopyLabel(copy).toLowerCase();
      return normalizedIdentifier === normalizedQuery || normalizedQuery.includes(normalizedIdentifier);
    });
  };

  const applyCopySelection = (copy: CopyOption) => {
    const matchingTitle = titleOptions.find((title) => title.id === copy.titleId);
    setSelectedCopyId(copy.id);
    setCopyQuery(formatCopyLabel(copy));

    if (matchingTitle) {
      setSelectedTitleId(matchingTitle.id);
      setTitleQuery(formatTitleLabel(matchingTitle));
    }
  };

  useEffect(() => {
    if (!isOpen) {
      setIsScannerOpen(false);
      setScannerError(null);
      setScannerStatus("Preparing camera...");
      return;
    }

    setSelectedUserId("");
    setUserQuery("");
    setSelectedTitleId("");
    setTitleQuery("");
    setSelectedCopyId("");
    setCopyQuery("");
    setDueDate(defaultDueDate);
    setIsScannerOpen(false);
    setScannerError(null);
    setScannerStatus("Preparing camera...");
  }, [isOpen, defaultDueDate]);

  useEffect(() => {
    const normalizedQuery = copyQuery.trim().toLowerCase();
    if (normalizedQuery === "") return;

    const matchingCopy = findMatchingCopy(normalizedQuery);
    if (!matchingCopy) return;

    applyCopySelection(matchingCopy);
  }, [copyQuery, availableCopies, titleOptions]);

  useEffect(() => {
    if (!isScannerOpen) {
      if (scanIntervalRef.current !== null) {
        window.clearInterval(scanIntervalRef.current);
        scanIntervalRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      return;
    }

    let cancelled = false;

    const startScanner = async () => {
      try {
        setScannerError(null);
        setScannerStatus("Preparing camera...");

        const barcodeDetectorCtor = (
          globalThis as typeof globalThis & { BarcodeDetector?: BarcodeDetectorConstructor }
        ).BarcodeDetector;
        const detector = barcodeDetectorCtor ? new barcodeDetectorCtor({ formats: ["qr_code"] }) : null;

        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera access is not available in this browser.");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        const video = videoRef.current;
        if (!video) {
          throw new Error("Camera preview could not be created.");
        }

        video.srcObject = stream;
        await video.play();

        setScannerStatus(
          detector
            ? "Point the camera at the physical copy QR code."
            : "Point the camera at the QR code. Using compatibility scan mode for Chrome.",
        );

        scanIntervalRef.current = window.setInterval(async () => {
          if (!videoRef.current || videoRef.current.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
            return;
          }

          try {
            let rawValue: string | undefined;

            if (detector) {
              const barcodes = await detector.detect(videoRef.current);
              rawValue = barcodes.find((barcode) => barcode.rawValue?.trim())?.rawValue?.trim();
            } else {
              const canvas = canvasRef.current;
              if (!canvas || !videoRef.current.videoWidth || !videoRef.current.videoHeight) {
                return;
              }

              canvas.width = videoRef.current.videoWidth;
              canvas.height = videoRef.current.videoHeight;

              const context = canvas.getContext("2d", { willReadFrequently: true });
              if (!context) {
                throw new Error("Could not read camera frames for QR scanning.");
              }

              context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
              const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
              const qrCode = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: "attemptBoth",
              });

              rawValue = qrCode?.data?.trim();
            }

            if (!rawValue) return;

            const matchingCopy = findMatchingCopy(rawValue);
            if (!matchingCopy) {
              setScannerStatus("QR scanned, but it does not match any available physical copy.");
              return;
            }

            applyCopySelection(matchingCopy);
            setIsScannerOpen(false);
          } catch {
            setScannerStatus("Scanning in progress...");
          }
        }, 350);
      } catch (error) {
        if (cancelled) return;
        setScannerError(error instanceof Error ? error.message : "Failed to start the QR scanner.");
      }
    };

    void startScanner();

    return () => {
      cancelled = true;
      if (scanIntervalRef.current !== null) {
        window.clearInterval(scanIntervalRef.current);
        scanIntervalRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [isScannerOpen, availableCopies, titleOptions]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedUserId || !selectedTitleId || !selectedCopyId) {
      alert("Select a user, a book title, and a free physical copy.");
      return;
    }
    onSubmit(selectedUserId, selectedCopyId, dueDate || defaultDueDate);
    onClose();
  };

  const userSelectionValid = selectedUserId !== "";
  const titleSelectionValid = selectedTitleId !== "";
  const copySelectionValid = selectedCopyId !== "";

  return (
    <>
      <ModalForm
        isOpen={isOpen}
        onClose={onClose}
        title="New Borrow"
        onSubmit={handleSubmit}
        submitLabel="Create Borrow"
      >
        <AutocompleteField
          label="User Email"
          icon={<User className="w-5 h-5" strokeWidth={1.5} />}
          value={userQuery}
          placeholder="Start typing user email..."
          options={filteredUsers}
          getOptionKey={(user) => user.id}
          getOptionLabel={formatUserLabel}
          onChange={(value) => {
            setUserQuery(value);
            setSelectedUserId("");
            setSelectedTitleId("");
            setTitleQuery("");
            setSelectedCopyId("");
            setCopyQuery("");
          }}
          onSelect={(user) => {
            setSelectedUserId(user.id);
            setUserQuery(formatUserLabel(user));
            setSelectedTitleId("");
            setTitleQuery("");
            setSelectedCopyId("");
            setCopyQuery("");
          }}
          emptyMessage="No users match this email."
        />

        {selectedUser && selectedUser.unpaidFines > 0 && (
          <div className="rounded-2xl border border-[#C27B66]/30 bg-[#C27B66]/10 px-4 py-3 text-sm text-[#8F4C39]">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" strokeWidth={1.5} />
              <p>
                This customer has {selectedUser.unpaidFines} unpaid fine{selectedUser.unpaidFines === 1 ? "" : "s"}.
              </p>
            </div>
          </div>
        )}

        <AutocompleteField
          label="Book Title"
          icon={<Book className="w-5 h-5" strokeWidth={1.5} />}
          value={titleQuery}
          placeholder={userSelectionValid ? "Start typing book title..." : "Select a user first"}
          disabled={!userSelectionValid}
          options={filteredTitles}
          getOptionKey={(title) => title.id}
          getOptionLabel={formatTitleLabel}
          onChange={(value) => {
            setTitleQuery(value);
            setSelectedTitleId("");
            setSelectedCopyId("");
            setCopyQuery("");
          }}
          onSelect={(title) => {
            setSelectedTitleId(title.id);
            setTitleQuery(formatTitleLabel(title));
            setSelectedCopyId("");
            setCopyQuery("");
          }}
          emptyMessage="No available titles match this name."
        />

        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <AutocompleteField
            label="Physical Copy"
            icon={<Copy className="w-5 h-5" strokeWidth={1.5} />}
            value={copyQuery}
            placeholder={userSelectionValid ? "Start typing physical copy hash..." : "Select a user first"}
            disabled={!userSelectionValid}
            options={filteredCopies}
            getOptionKey={(copy) => copy.id}
            getOptionLabel={formatCopyLabel}
            onChange={(value) => {
              setCopyQuery(value);
              setSelectedCopyId("");
            }}
            onSelect={(copy) => {
              applyCopySelection(copy);
            }}
            emptyMessage="No free physical copies match this search."
            wrapperClassName="flex-1"
          />

          <button
            type="button"
            onClick={() => {
              setScannerError(null);
              setScannerStatus("Preparing camera...");
              setIsScannerOpen(true);
            }}
            disabled={!userSelectionValid}
            className={`flex h-[50px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium transition-colors md:mb-0 ${
              userSelectionValid
                ? "bg-[#8C9A84] text-white hover:bg-[#71816B]"
                : "bg-[#E6E2DA] text-[#A89F91] cursor-not-allowed"
            }`}
          >
            <ScanLine className="w-4 h-4" strokeWidth={1.5} />
            Scan QR Copy
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2D3A31] mb-2">Due Date</label>
          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A89F91]" strokeWidth={1.5} />
            <input
              type="date"
              value={dueDate || defaultDueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-[#E6E2DA] focus:outline-none focus:ring-2 focus:ring-[#8C9A84]/50 focus:border-[#8C9A84] transition-all"
              required
            />
          </div>
        </div>

        {(!userSelectionValid || !titleSelectionValid || !copySelectionValid) && (
          <p className="text-sm text-[#A89F91]">
            Select a user, then either choose a title or type a physical copy hash. A valid copy fills the book automatically.
          </p>
        )}
      </ModalForm>

      <Modal isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} title="Scan Physical Copy QR" size="xl">
        <div className="p-6 space-y-4">
          <div className="overflow-hidden rounded-3xl border border-[#E6E2DA] bg-[#F3F0EA]">
            <video ref={videoRef} className="h-[420px] w-full bg-[#1F1F1F] object-cover" playsInline muted />
            <canvas ref={canvasRef} className="hidden" />
          </div>

          {scannerError ? (
            <p className="rounded-2xl bg-[#C27B66]/10 px-4 py-3 text-sm text-[#C27B66]">{scannerError}</p>
          ) : (
            <p className="rounded-2xl bg-[#F9F8F4] px-4 py-3 text-sm text-[#2D3A31]">{scannerStatus}</p>
          )}

          <p className="text-sm text-[#A89F91]">
            Open the QR code for the physical copy in front of the camera. If the code contains the copy hash, the form fills it automatically.
          </p>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setIsScannerOpen(false)}
              className="flex-1 rounded-full border border-[#E6E2DA] px-5 py-3 text-sm font-medium text-[#A89F91] hover:bg-[#F9F8F4] transition-colors"
            >
              Close Scanner
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
