import React, { useState } from 'react';
import { AlertCircle, Check, Copy, ExternalLink, X } from 'lucide-react';

export interface AuthNoticeInfo {
  title: string;
  message: string;
  code?: string;
  canTryRedirect?: boolean;
  unauthorizedDomain?: string;
}

interface AuthNoticeBannerProps {
  notice: AuthNoticeInfo | null;
  authBusy?: boolean;
  onTryRedirect?: () => void;
  onDismiss: () => void;
}

export const AuthNoticeBanner: React.FC<AuthNoticeBannerProps> = ({
  notice,
  authBusy = false,
  onTryRedirect,
  onDismiss,
}) => {
  const [copied, setCopied] = useState(false);

  if (!notice) return null;

  const handleCopyDomain = async () => {
    if (!notice.unauthorizedDomain) return;
    try {
      await navigator.clipboard.writeText(notice.unauthorizedDomain);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failures on restricted mobile browsers
    }
  };

  return (
    <div
      role="alert"
      className="mt-2 rounded-xl border border-[#E5B769] bg-[#FFF8E7] px-3 py-2.5 text-left text-xs text-[#4A3418] shadow-xs"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <AlertCircle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-1">
            <div className="font-bold text-[#78350F] leading-snug">{notice.title}</div>
            <p className="text-[11px] leading-relaxed text-[#5C4426]">{notice.message}</p>

            {notice.unauthorizedDomain && (
              <div className="pt-1 flex flex-wrap items-center gap-1.5">
                <code className="px-2 py-0.5 rounded-md bg-white border border-[#E5D2B0] font-[var(--font-mono)] text-[10px] text-[#2B241A] break-all">
                  {notice.unauthorizedDomain}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyDomain()}
                  className="min-h-[30px] px-2 py-0.5 rounded-lg border border-[#D4B47A] bg-white hover:bg-[#F7EED8] text-[11px] font-bold text-[#6E4414] inline-flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-[#2D5A27]" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy Domain'}</span>
                </button>
              </div>
            )}

            {notice.canTryRedirect && onTryRedirect && (
              <div className="pt-1">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onTryRedirect}
                  className="min-h-[34px] px-3 py-1 rounded-lg bg-[#2D5A27] hover:bg-[#23481E] text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>{authBusy ? 'Opening Google...' : 'Use Full-Page Google Sign-In'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss sign-in message"
          className="p-1 rounded-lg text-[#78350F] hover:bg-[#F3E2BA] cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
