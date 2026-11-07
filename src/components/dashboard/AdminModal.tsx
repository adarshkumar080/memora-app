import React, { useState } from 'react';
import { MemoraStore, StudentVerification } from '@/lib/memora-store';
import {
  X,
  TrendingUp,
  GraduationCap,
  Users,
  Check,
  XCircle,
  Eye,
  DollarSign,
  ShieldAlert,
} from 'lucide-react';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataChanged?: () => void;
}

export function AdminModal({ isOpen, onClose, onDataChanged }: AdminModalProps) {
  const [stats, setStats] = useState(MemoraStore.getAdminRevenueStats());
  const [students, setStudents] = useState<StudentVerification[]>(
    MemoraStore.getStudentVerifications()
  );
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleReview = (id: string, status: 'approved' | 'rejected') => {
    MemoraStore.reviewStudentVerification(id, status);
    setStats(MemoraStore.getAdminRevenueStats());
    setStudents(MemoraStore.getStudentVerifications());
    onDataChanged?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#faf7f2] border border-[#e8dfd1] p-6 sm:p-8 shadow-2xl text-[#2b2118]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-full text-[#8c7b6f] hover:bg-[#ebdccc] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                Admin Console
              </span>
            </div>
            <h2 className="font-serif text-3xl font-bold mt-2 text-[#2b2118]">
              Revenue &amp; Student Approvals
            </h2>
            <p className="text-xs text-[#8c7b6f] mt-0.5">
              Live metrics for Razorpay subscriptions and student discount verifications.
            </p>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white border border-[#e8dfd1] p-5 shadow-sm">
              <div className="flex items-center justify-between text-[#8c7b6f] mb-2">
                <span className="text-xs font-semibold">Total Revenue (INR)</span>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="font-serif text-3xl font-bold text-[#2b2118]">
                ₹{stats.totalRevenueINR}
              </div>
              <p className="text-[10px] text-[#8c7b6f] mt-1">
                From {stats.totalOrders} captured orders
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#e8dfd1] p-5 shadow-sm">
              <div className="flex items-center justify-between text-[#8c7b6f] mb-2">
                <span className="text-xs font-semibold">Pending Verifications</span>
                <GraduationCap className="w-4 h-4 text-amber-600" />
              </div>
              <div className="font-serif text-3xl font-bold text-amber-700">
                {stats.pendingStudents}
              </div>
              <p className="text-[10px] text-[#8c7b6f] mt-1">
                {stats.approvedStudents} approved students
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#e8dfd1] p-5 shadow-sm">
              <div className="flex items-center justify-between text-[#8c7b6f] mb-2">
                <span className="text-xs font-semibold">Active Subscriptions</span>
                <Users className="w-4 h-4 text-[#e07a5f]" />
              </div>
              <div className="font-serif text-3xl font-bold text-[#2b2118]">
                {stats.planCounts.plus + stats.planCounts.premium}
              </div>
              <p className="text-[10px] text-[#8c7b6f] mt-1">
                Plus: {stats.planCounts.plus} &bull; Premium: {stats.planCounts.premium}
              </p>
            </div>
          </div>

          {/* Student Verifications Queue */}
          <div>
            <h3 className="font-serif font-bold text-lg text-[#2b2118] mb-3 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#e07a5f]" />
              <span>Student ID Card Verification Queue</span>
            </h3>

            {students.length === 0 ? (
              <p className="text-xs text-[#8c7b6f] italic p-4 bg-white rounded-2xl border border-[#e8dfd1]">
                No student verification requests submitted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {students.map((st) => (
                  <div
                    key={st.id}
                    className="p-4 rounded-2xl bg-white border border-[#e8dfd1] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs shadow-sm"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#2b2118]">{st.userName}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            st.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : st.status === 'rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {st.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[#6e5d50]">
                        <strong>College:</strong> {st.collegeName} &bull; {st.userEmail}
                      </p>
                      <p className="text-[10px] text-[#8c7b6f]">
                        Requested: {new Date(st.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {st.studentIdCardUrl && (
                        <button
                          onClick={() => setPreviewImage(st.studentIdCardUrl)}
                          className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-[#2b2118] text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View ID</span>
                        </button>
                      )}

                      {st.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleReview(st.id, 'approved')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 transition-all shadow-sm"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve (50%)</span>
                          </button>
                          <button
                            onClick={() => handleReview(st.id, 'rejected')}
                            className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Image Preview Modal */}
        {previewImage && (
          <div
            onClick={() => setPreviewImage(null)}
            className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4 cursor-pointer"
          >
            <div className="max-w-xl bg-white p-2 rounded-2xl shadow-2xl relative">
              <img
                src={previewImage}
                alt="Student ID Card"
                className="w-full h-auto rounded-xl object-contain max-h-[80vh]"
              />
              <p className="text-center text-[11px] text-stone-500 mt-2">
                Click anywhere to close
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
