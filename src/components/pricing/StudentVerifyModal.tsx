import { GraduationCap, ShieldCheck, X } from "lucide-react";

interface StudentVerifyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StudentVerifyModal({ isOpen, onClose }: StudentVerifyModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50">
            <GraduationCap className="h-6 w-6 text-amber-700" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-stone-500 hover:bg-stone-100"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <h2 className="mt-5 font-serif text-2xl font-bold text-[#2b2118]">
          Student discount verification is unavailable
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#6e5d50]">
          We haven&apos;t configured secure student-ID uploads and review yet, so this page will not
          collect or store your documents. Please check back later.
        </p>
        <div className="mt-5 flex items-center gap-2 rounded-2xl bg-emerald-50 p-3 text-xs text-emerald-800">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Your student ID is not being requested or saved.</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-2xl bg-[#2b2118] px-4 py-3 text-sm font-bold text-white hover:bg-[#44362c]"
        >
          Close
        </button>
      </div>
    </div>
  );
}
