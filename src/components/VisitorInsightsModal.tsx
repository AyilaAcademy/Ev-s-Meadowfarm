import React, { useCallback, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  BarChart3,
  Calendar,
  Cloud,
  Laptop,
  RefreshCw,
  Smartphone,
  Tablet,
  Users,
  X,
} from 'lucide-react';
import { fetchOwnerVisitorInsights, OwnerVisitorInsights } from '../game/cloudSync';

interface VisitorInsightsModalProps {
  user: User | null;
  onClose: () => void;
}

function formatVisitTime(ms: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

export const VisitorInsightsModal: React.FC<VisitorInsightsModalProps> = ({ user, onClose }) => {
  const [insights, setInsights] = useState<OwnerVisitorInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchOwnerVisitorInsights(user);
      setInsights(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load visitor stats right now.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const maxDayCount = Math.max(1, ...(insights?.dailySeries.map((d) => d.count) ?? [1]));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/60 p-3 sm:p-5 overflow-y-auto overscroll-contain touch-pan-y"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] shadow-2xl overflow-hidden my-auto"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[#E5D9C3] bg-[#F4ECDC]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#2D5A27] text-white flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#263A1F] leading-tight truncate">
                Visitor Insights
              </h2>
              <p className="text-xs font-medium text-[#5C4B3A] truncate">
                Private owner dashboard for Ev&apos;s Meadowfarm
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void loadData()}
              disabled={loading}
              title="Refresh Visitor Stats"
              className="min-h-[36px] px-2.5 py-1.5 rounded-xl border border-[#D5C6AA] bg-white text-xs font-bold text-[#2B241A] hover:bg-[#EFE7D6] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#2D5A27] ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Visitor Insights"
              className="min-h-[36px] min-w-[36px] rounded-xl border border-[#D5C6AA] bg-white text-[#5C4B3A] hover:bg-[#EFE7D6] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 sm:p-5 space-y-4">
          {loading && !insights ? (
            <div className="py-12 text-center text-sm font-semibold text-[#5C4B3A]">
              Loading visitor activity...
            </div>
          ) : errorMsg ? (
            <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-xs sm:text-sm text-[#991B1B] font-medium">
              Could not load visitor insights right now. Make sure you are signed in with your owner Google account and try refreshing.
            </div>
          ) : insights ? (
            <>
              {/* Key Metrics Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="rounded-xl border border-[#E2D6BE] bg-white p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[#6B5B4A]">
                    Total Visits
                  </div>
                  <div className="mt-1 font-[var(--font-mono)] text-2xl font-extrabold text-[#263A1F] tabular-nums">
                    {insights.totalVisits}
                  </div>
                </div>
                <div className="rounded-xl border border-[#C6DFBF] bg-[#EEF8EB] p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[#2D5A27]">
                    Visits Today
                  </div>
                  <div className="mt-1 font-[var(--font-mono)] text-2xl font-extrabold text-[#2D5A27] tabular-nums">
                    {insights.visitsToday}
                  </div>
                </div>
                <div className="rounded-xl border border-[#E2D6BE] bg-white p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[#6B5B4A]">
                    Unique Visitors
                  </div>
                  <div className="mt-1 font-[var(--font-mono)] text-2xl font-extrabold text-[#B45309] tabular-nums">
                    {insights.uniqueVisitors}
                  </div>
                </div>
                <div className="rounded-xl border border-[#E2D6BE] bg-white p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[#6B5B4A] inline-flex items-center gap-1">
                    <Cloud className="w-3 h-3 text-[#1D4ED8]" />
                    <span>Cloud Accounts</span>
                  </div>
                  <div className="mt-1 font-[var(--font-mono)] text-2xl font-extrabold text-[#1D4ED8] tabular-nums">
                    {insights.syncedAccountsCount}
                  </div>
                </div>
              </div>

              {/* 7-Day Activity Chart */}
              <div className="rounded-xl border border-[#E2D6BE] bg-white p-3.5 sm:p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-[#263A1F]">
                    <Calendar className="w-4 h-4 text-[#2D5A27]" />
                    <span>Last 7 Days</span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#6B5B4A]">
                    {insights.returningVisits} returning visits
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
                  {insights.dailySeries.map((bucket) => {
                    const pct = Math.max(8, Math.round((bucket.count / maxDayCount) * 100));
                    return (
                      <div key={bucket.dayKey} className="flex flex-col items-center gap-1 h-full justify-end">
                        <span className="text-[11px] font-[var(--font-mono)] font-bold text-[#263A1F] tabular-nums">
                          {bucket.count}
                        </span>
                        <div className="w-full max-w-[34px] flex-1 flex items-end">
                          <div
                            className={`w-full rounded-t-lg transition-all ${
                              bucket.label === 'Today' ? 'bg-[#2D5A27]' : 'bg-[#7BB661]'
                            }`}
                            style={{ height: `${bucket.count === 0 ? 6 : pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-[#6B5B4A] truncate">
                          {bucket.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Device Breakdown */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-[#E2D6BE] bg-white px-3 py-2.5 flex items-center gap-2.5">
                  <Smartphone className="w-4 h-4 text-[#D97706] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[#6B5B4A]">Phones</div>
                    <div className="font-[var(--font-mono)] text-base font-bold text-[#263A1F] tabular-nums">
                      {insights.deviceCounts.mobile}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-[#E2D6BE] bg-white px-3 py-2.5 flex items-center gap-2.5">
                  <Tablet className="w-4 h-4 text-[#2D5A27] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[#6B5B4A]">Tablets</div>
                    <div className="font-[var(--font-mono)] text-base font-bold text-[#263A1F] tabular-nums">
                      {insights.deviceCounts.tablet}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-[#E2D6BE] bg-white px-3 py-2.5 flex items-center gap-2.5">
                  <Laptop className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[#6B5B4A]">Computers</div>
                    <div className="font-[var(--font-mono)] text-base font-bold text-[#263A1F] tabular-nums">
                      {insights.deviceCounts.desktop}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Visits List */}
              <div className="rounded-xl border border-[#E2D6BE] bg-white overflow-hidden">
                <div className="px-3.5 py-2.5 border-b border-[#EFE6D4] bg-[#FAF5E8] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-[#263A1F]">
                    <Users className="w-4 h-4 text-[#2D5A27]" />
                    <span>Recent Visits</span>
                  </div>
                  <span className="text-[11px] font-semibold text-[#6B5B4A]">
                    Anonymous &amp; kid-safe (no personal info)
                  </span>
                </div>

                {insights.recentVisits.length === 0 ? (
                  <p className="p-4 text-xs text-[#6B5B4A] text-center">
                    No visits recorded yet. Visits will appear here automatically whenever someone opens the game.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F0E8D8] max-h-60 overflow-y-auto farm-scroll">
                    {insights.recentVisits.map((v) => (
                      <div
                        key={v.visitId}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {v.deviceType === 'mobile' ? (
                            <Smartphone className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                          ) : v.deviceType === 'tablet' ? (
                            <Tablet className="w-3.5 h-3.5 text-[#2D5A27] shrink-0" />
                          ) : (
                            <Laptop className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                          )}
                          <span className="font-bold text-[#263A1F] capitalize">{v.deviceType}</span>
                          <span className="text-[#6B5B4A] font-medium">
                            {v.isReturning ? 'Returning visitor' : 'New visitor'}
                            {v.isSignedIn ? ' · Signed in' : ''}
                          </span>
                        </div>
                        <span className="font-[var(--font-mono)] text-[11px] font-semibold text-[#6B5B4A] shrink-0 tabular-nums">
                          {formatVisitTime(v.createdAtMs)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
