import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Monitor,
  Share2,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { farmAudio } from '../game/audio';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

const FALLBACK_SHARE_URL = 'https://ais-pre-tbeniinhlrl3serro5x26y-667612216.us-west1.run.app';

export function getShareableAppUrl(): string {
  if (typeof window === 'undefined') return FALLBACK_SHARE_URL;
  const href = window.location.href;
  if (
    href.startsWith('http://localhost') ||
    href.startsWith('http://127.0.0.1') ||
    href.startsWith('about:') ||
    href.startsWith('blob:')
  ) {
    return FALLBACK_SHARE_URL;
  }
  return href.split('#')[0];
}

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

interface PWAInstallButtonProps {
  compact?: boolean;
  iconOnlyMobile?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  iconOnlyMobile = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (isInstalled) {
    return null;
  }

  const shareUrl = getShareableAppUrl();

  const handleInstallClick = async () => {
    farmAudio.playSfx('click');
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const handleCopyInstallUrl = async () => {
    farmAudio.playSfx('coin');
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2600);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        title="Install Ev's Meadowfarm for offline play"
        aria-label="Install Ev's Meadowfarm App"
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2D5A27]/35 bg-[#EBF5E8] font-bold text-[#1F461B] shadow-xs transition-all hover:bg-[#DCEFD7] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
          compact
            ? 'px-2.5 py-1 text-xs min-h-[36px]'
            : 'px-4 py-2.5 text-sm min-h-[44px]'
        }`}
      >
        <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#2D5A27]" />
        <span className={iconOnlyMobile ? 'hidden lg:inline' : ''}>
          {compact ? 'Install' : 'Install App'}
        </span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-4"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Install Ev's Meadowfarm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain touch-pan-y farm-scroll rounded-2xl border border-[#D8CCB4] bg-[#FBF7EE] p-5 sm:p-6 shadow-2xl text-[#2B241A] space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-[var(--font-display)] text-xl font-bold text-[#263A1F]">
                  Install Ev&apos;s Meadowfarm
                </h3>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#574938]">
                  Save the farm right on your home screen or desktop so you can play offline on road trips and flights!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="min-h-[36px] min-w-[36px] rounded-xl border border-[#D5C6AA] bg-white flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {/* iPhone / iPad Safari */}
              <div
                className={`rounded-xl border p-3.5 ${
                  isIOS
                    ? 'border-[#2D5A27] bg-[#ECF8E9]'
                    : 'border-[#DFD2B8] bg-white'
                }`}
              >
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#263A1F]">
                  <Smartphone className="w-4 h-4 text-[#2D5A27] shrink-0" />
                  <span>iPhone &amp; iPad (Safari)</span>
                </div>
                <ol className="mt-2 space-y-1 text-xs text-[#3A3022] list-decimal pl-5 leading-relaxed">
                  <li>
                    Open this link in <strong>Safari</strong> and tap the <strong>Share</strong> icon.
                  </li>
                  <li>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </li>
                  <li>
                    Tap <strong>Add</strong> — your farm saves automatically!
                  </li>
                </ol>
              </div>

              {/* Android Chrome */}
              <div className="rounded-xl border border-[#DFD2B8] bg-white p-3.5">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#263A1F]">
                  <Smartphone className="w-4 h-4 text-[#D97706] shrink-0" />
                  <span>Android Phone or Tablet (Chrome)</span>
                </div>
                <ol className="mt-2 space-y-1 text-xs text-[#3A3022] list-decimal pl-5 leading-relaxed">
                  <li>
                    Tap the <strong>⋮ menu</strong> in the top-right corner of Chrome.
                  </li>
                  <li>
                    Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>).
                  </li>
                </ol>
              </div>

              {/* Desktop Chrome / Edge */}
              <div className="rounded-xl border border-[#DFD2B8] bg-white p-3.5">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#263A1F]">
                  <Monitor className="w-4 h-4 text-[#0284C7] shrink-0" />
                  <span>Computer (Chrome or Edge)</span>
                </div>
                <p className="mt-1.5 text-xs text-[#3A3022] leading-relaxed">
                  Open the farm link in its own browser tab, then click the{' '}
                  <strong>Install</strong> icon on the right side of the address bar.
                </p>
              </div>
            </div>

            {/* Copy direct link helper (especially handy when viewing inside a preview window) */}
            <div className="rounded-xl border border-[#E5D9C3] bg-[#F4ECDC] p-3 space-y-2">
              <div className="text-[11px] font-bold text-[#5C4B3A]">
                Direct App Link (for Safari or Chrome)
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label="Direct link to install Ev's Meadowfarm"
                  className="flex-1 min-w-0 rounded-lg border border-[#D5C6AA] bg-white px-2.5 py-1.5 text-xs font-[var(--font-mono)] text-[#2B241A] select-text"
                />
                <button
                  type="button"
                  onClick={handleCopyInstallUrl}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#2D5A27] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#23481E] transition-colors cursor-pointer"
            >
              Got It — Back to the Farm
            </button>
          </div>
        </div>
      )}
    </>
  );
};

interface ShareAppButtonProps {
  compact?: boolean;
  iconOnlyMobile?: boolean;
  farmName?: string;
}

export const ShareAppButton: React.FC<ShareAppButtonProps> = ({
  compact = false,
  iconOnlyMobile = false,
  farmName,
}) => {
  const [copiedInline, setCopiedInline] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copiedModal, setCopiedModal] = useState(false);

  const shareUrl = getShareableAppUrl();
  const shareTitle = farmName ? `${farmName} · Ev's Meadowfarm` : "Ev's Meadowfarm";
  const shareText = farmName
    ? `Come play ${farmName} in Ev's Meadowfarm! Grow seasonal crops, care for chickens, cows, goats, sheep, pigs & horses, and learn supply & demand — even offline!`
    : "Come play Ev's Meadowfarm! Grow seasonal crops, care for chickens, cows, goats, sheep, pigs & horses, and learn supply & demand — even offline!";

  const handleShare = async () => {
    farmAudio.playSfx('click');
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {
        // User cancelled native share sheet -> do not force fallback modal
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    // Fallback: copy link + open clean Share modal so family/friends can easily send it
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      setCopiedInline(true);
      setCopiedModal(true);
      window.setTimeout(() => setCopiedInline(false), 2600);
    }
    setShowShareModal(true);
  };

  const handleCopyLink = async () => {
    farmAudio.playSfx('coin');
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      setCopiedModal(true);
      window.setTimeout(() => setCopiedModal(false), 2600);
    }
  };

  const handleCopyInvite = async () => {
    farmAudio.playSfx('coin');
    const ok = await copyTextSafely(`${shareText}\n${shareUrl}`);
    if (ok) {
      setCopiedModal(true);
      window.setTimeout(() => setCopiedModal(false), 2600);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleShare}
        title="Share Ev's Meadowfarm with family and friends"
        aria-label="Share Ev's Meadowfarm"
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D97706]/40 bg-[#FFF8EB] font-bold text-[#92400E] shadow-xs transition-all hover:bg-[#FEF3C7] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
          compact
            ? 'px-2.5 py-1 text-xs min-h-[36px]'
            : 'px-4 py-2.5 text-sm min-h-[44px]'
        }`}
      >
        {copiedInline ? (
          <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#15803D]" />
        ) : (
          <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#D97706]" />
        )}
        <span className={iconOnlyMobile ? 'hidden lg:inline' : ''}>
          {copiedInline ? 'Copied!' : compact ? 'Share' : 'Share Farm'}
        </span>
      </button>

      {showShareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-4"
          onClick={() => setShowShareModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Share Ev's Meadowfarm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#D8CCB4] bg-[#FBF7EE] p-5 sm:p-6 shadow-2xl text-[#2B241A] space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-[var(--font-display)] text-xl font-bold text-[#263A1F]">
                  Share Ev&apos;s Meadowfarm
                </h3>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#574938]">
                  Send this link to family, friends, or another device so they can grow their own farm!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowShareModal(false)}
                aria-label="Close share dialog"
                className="min-h-[36px] min-w-[36px] rounded-xl border border-[#D5C6AA] bg-white flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {copiedModal && (
              <div className="rounded-xl border border-[#A7D7A0] bg-[#ECF8E9] px-3.5 py-2 text-xs font-bold text-[#15803D] inline-flex items-center gap-2 w-full">
                <Check className="w-4 h-4 shrink-0" />
                <span>Farm link copied! Paste it into any text message or email.</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#5C4B3A]" htmlFor="share-farm-url-input">
                Farm App Link
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="share-farm-url-input"
                  type="text"
                  readOnly
                  value={shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="flex-1 min-w-0 rounded-xl border border-[#D5C6AA] bg-white px-3 py-2 text-xs font-[var(--font-mono)] text-[#2B241A] select-text"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#E5D9C3] bg-white p-3 space-y-2">
              <div className="text-[11px] font-bold text-[#6B5B4A]">Ready-to-Send Invite Note</div>
              <p className="text-xs text-[#3A3022] leading-relaxed">{shareText}</p>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="w-full min-h-[40px] rounded-xl bg-[#D97706] hover:bg-[#B45309] px-4 py-2 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Invite Message + Link</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowShareModal(false)}
              className="w-full min-h-[42px] rounded-xl border border-[#D5C6AA] bg-[#F4ECDC] px-4 py-2 text-xs font-bold text-[#4A3D2C] hover:bg-[#EAE0CB] cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineTravelNotice: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-32 left-3 z-40 flex items-center gap-2 rounded-xl border border-[#B45309]/30 bg-[#FEF3C7] px-3.5 py-2 text-xs font-semibold text-[#78350F] shadow-md pointer-events-auto"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0 text-[#B45309]" />
      <span>Offline Travel Mode · Farm Saved Locally</span>
    </div>
  );
};
