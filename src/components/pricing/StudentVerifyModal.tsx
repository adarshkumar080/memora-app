import React, { useState } from 'react';
import { MemoraStore } from '@/lib/memora-store';
import { X, GraduationCap, Upload, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface StudentVerifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified?: () => void;
}

export function StudentVerifyModal({ isOpen, onClose, onVerified }: StudentVerifyModalProps) {
  const user = MemoraStore.getUser();
  const [collegeName, setCollegeName] = useState('');
  const [studentIdImage, setStudentIdImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setStudentIdImage(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!collegeName.trim() || !studentIdImage) {
      toast.error('Please provide your university name and student ID card photo.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      MemoraStore.submitStudentVerification({
        collegeName: collegeName.trim(),
        studentIdCardUrl: studentIdImage,
      });

      setIsSubmitting(false);
      setSubmittedSuccess(true);
      onVerified?.();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-6 sm:p-8 shadow-2xl text-[#2b2118]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {submittedSuccess ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#2b2118]">
              Verification Request Received!
            </h3>
            <p className="text-xs text-[#6e5d50] max-w-sm mx-auto leading-relaxed">
              Your student ID for <strong>{collegeName}</strong> has been uploaded to the private verification queue. You can also use code <code className="bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-mono font-bold">STUDENT50</code> at checkout right away!
            </p>
            <div className="pt-4">
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-2xl bg-[#2b2118] text-white text-xs font-bold hover:bg-black transition-all"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mb-3 shadow-sm">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#2b2118]">
                Student Verification
              </h2>
              <p className="text-xs text-[#8c7b6f] mt-1">
                Verified college & high school students enjoy 50% discount on all Memora Plus and Premium subscriptions.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#5a483c] mb-1.5">
                  University / College / School Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Stanford University, IIT Delhi, Oxford..."
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  className="w-full rounded-2xl bg-white border border-[#e8dfd1] px-4 py-3 text-xs text-[#2b2118] placeholder-[#b0a094] focus:outline-none focus:ring-2 focus:ring-[#e07a5f]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#5a483c] mb-1.5">
                  Student ID Card / Enrollment Letter (Photo) *
                </label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-[#e8dfd1] border-dashed rounded-2xl bg-white hover:border-[#e07a5f] transition-colors relative cursor-pointer">
                  {studentIdImage ? (
                    <div className="text-center space-y-2">
                      <img
                        src={studentIdImage}
                        alt="Student ID Preview"
                        className="max-h-36 mx-auto rounded-lg shadow border border-stone-200 object-cover"
                      />
                      <p className="text-[10px] text-emerald-700 font-bold">
                        ID Card Uploaded &bull; Click to replace
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1 text-center">
                      <Upload className="mx-auto h-8 w-8 text-[#8c7b6f]" />
                      <div className="flex text-xs text-[#6e5d50]">
                        <span className="font-semibold text-[#e07a5f]">Click to upload student ID</span>
                      </div>
                      <p className="text-[10px] text-[#8c7b6f]">PNG, JPG up to 5MB</p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#ebdccc]/40 p-3.5 border border-[#e8dfd1] text-[11px] text-[#6e5d50] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2a9d8f] shrink-0" />
                <span>
                  Private storage guaranteed: your student documents are stored securely in your private vault and never shared.
                </span>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-2xl bg-white border border-[#e8dfd1] text-xs font-semibold text-[#5a483c] hover:bg-[#ebdccc]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !collegeName || !studentIdImage}
                className="px-6 py-2.5 rounded-2xl bg-[#e07a5f] hover:bg-[#cf6a4f] text-white text-xs font-bold transition-all shadow-md disabled:opacity-40"
              >
                {isSubmitting ? 'Uploading...' : 'Submit Verification'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
