import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Copy,
  Download,
  Link2,
  Monitor,
  Quote,
  Share2,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { farmAudio } from '../game/audio';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

const FALLBACK_SHARE_URL = 'https://ais-pre-kpxah3p3uacpi75yv55vuo-320660122290.us-east1.run.app';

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
  menuItem?: boolean;
  onModalClose?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  iconOnlyMobile = false,
  menuItem = false,
  onModalClose,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (isInstalled) {
    return null;
  }

  const shareUrl = getShareableAppUrl();

  const closeGuide = () => {
    setShowGuide(false);
    onModalClose?.();
  };

  const handleInstallClick = async () => {
    farmAudio.playSfx('click');
    if (isInstallable) {
      await install();
      onModalClose?.();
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
        role={menuItem ? 'menuitem' : undefined}
        onClick={handleInstallClick}
        title="Install Ev's Meadowfarm for offline play"
        aria-label="Install Ev's Meadowfarm App"
        className={
          menuItem
            ? 'w-full min-h-[38px] px-2.5 py-1.5 rounded-xl hover:bg-[#F2E9D6] flex items-center gap-2 text-xs font-bold text-[#2B241A] text-left cursor-pointer transition-colors'
            : `inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2D5A27]/35 bg-[#EBF5E8] font-bold text-[#1F461B] shadow-xs transition-all hover:bg-[#DCEFD7] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                compact
                  ? 'px-2.5 py-1 text-xs min-h-[36px]'
                  : 'px-4 py-2.5 text-sm min-h-[44px]'
              }`
        }
      >
        <Download
          className={
            menuItem
              ? 'w-4 h-4 shrink-0 text-[#2D5A27]'
              : 'w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#2D5A27]'
          }
        />
        <span className={!menuItem && iconOnlyMobile ? 'hidden lg:inline' : ''}>
          {menuItem ? 'Install App' : compact ? 'Install' : 'Install App'}
        </span>
      </button>

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-4"
            onClick={closeGuide}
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
                onClick={closeGuide}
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
              onClick={closeGuide}
              className="w-full min-h-[44px] rounded-xl bg-[#2D5A27] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#23481E] transition-colors cursor-pointer"
            >
              Got It — Back to the Farm
            </button>
          </div>
          </div>,
          document.body
        )}
    </>
  );
};

interface ShareAppButtonProps {
  compact?: boolean;
  iconOnlyMobile?: boolean;
  farmName?: string;
  menuItem?: boolean;
  onModalClose?: () => void;
}

export const ShareAppButton: React.FC<ShareAppButtonProps> = ({
  compact = false,
  iconOnlyMobile = false,
  farmName,
  menuItem = false,
  onModalClose,
}) => {
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareMode, setShareMode] = useState<'quote' | 'url'>('quote');
  const [includeUrlWithQuote, setIncludeUrlWithQuote] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const closeShareModal = () => {
    setShowShareModal(false);
    onModalClose?.();
  };

  const shareUrl = getShareableAppUrl();
  const shareTitle = farmName ? `${farmName} · Ev's Meadowfarm` : "Ev's Meadowfarm";
  const cozyQuotePresets = [
    {
      id: 'cozy-patience',
      label: 'Sunshine & Boots',
      text: '"Good things grow with patience, sunshine, and muddy boots." Come plant a meadow with me in Ev\'s Meadowfarm!',
    },
    {
      id: 'cozy-seeds',
      label: 'Plant a Smile',
      text: '"Plant a seed in the morning, tend it with kindness, and harvest joy all season long." Come visit Ev\'s Meadowfarm!',
    },
    {
      id: 'cozy-barn',
      label: 'Cozy Barnyard',
      text: '"Slow mornings, warm barn lanterns, and happy barnyard friends." Play cozy farm life with me in Ev\'s Meadowfarm!',
    },
    {
      id: 'farm-invite',
      label: 'Farm Invite',
      text: farmName
        ? `Come visit ${farmName} in Ev's Meadowfarm! Grow seasonal crops, care for barnyard animals, and farm together — even offline.`
        : "Come play Ev's Meadowfarm! Grow seasonal crops, care for barnyard animals, and farm together — even offline.",
    },
  ];

  const [selectedPresetId, setSelectedPresetId] = useState<string>('cozy-patience');
  const [customQuote, setCustomQuote] = useState<string>(cozyQuotePresets[0].text);

  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleOpenShareModal = () => {
    farmAudio.playSfx('click');
    setStatusMessage(null);
    setShareMode('quote');
    setShowShareModal(true);
  };

  const handleSelectPreset = (presetId: string, text: string) => {
    farmAudio.playSfx('click');
    setSelectedPresetId(presetId);
    setCustomQuote(text);
  };

  const handleShareLinkOnly = async () => {
    farmAudio.playSfx('click');
    if (supportsNativeShare) {
      try {
        await navigator.share({
          url: shareUrl,
        });
        flashStatus('URL shared!');
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      farmAudio.playSfx('coin');
      flashStatus('URL copied! Paste it into any text or message.');
    }
  };

  const handleCopyLinkOnly = async () => {
    farmAudio.playSfx('coin');
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      flashStatus('URL copied by itself!');
    }
  };

  const handleShareCozyQuote = async () => {
    farmAudio.playSfx('click');
    const trimmedQuote = customQuote.trim() || cozyQuotePresets[0].text;
    const copyPayload = includeUrlWithQuote ? `${trimmedQuote}\n${shareUrl}` : trimmedQuote;

    if (supportsNativeShare) {
      try {
        await navigator.share(
          includeUrlWithQuote
            ? {
                title: shareTitle,
                text: trimmedQuote,
                url: shareUrl,
              }
            : {
                text: trimmedQuote,
              }
        );
        flashStatus(includeUrlWithQuote ? 'Cozy quote and URL shared!' : 'Cozy quote shared!');
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }
    const ok = await copyTextSafely(copyPayload);
    if (ok) {
      farmAudio.playSfx('coin');
      flashStatus(
        includeUrlWithQuote
          ? 'Cozy quote + URL copied! Paste it into any text or message.'
          : 'Cozy quote copied! Paste it into any text or message.'
      );
    }
  };

  const handleCopyCozyQuote = async () => {
    farmAudio.playSfx('coin');
    const trimmedQuote = customQuote.trim() || cozyQuotePresets[0].text;
    const copyPayload = includeUrlWithQuote ? `${trimmedQuote}\n${shareUrl}` : trimmedQuote;
    const ok = await copyTextSafely(copyPayload);
    if (ok) {
      flashStatus(includeUrlWithQuote ? 'Cozy quote + URL copied!' : 'Cozy quote copied!');
    }
  };

  return (
    <>
      <button
        type="button"
        role={menuItem ? 'menuitem' : undefined}
        onClick={handleOpenShareModal}
        title="Share a cozy farm quote or just the URL"
        aria-label="Share Ev's Meadowfarm"
        className={
          menuItem
            ? 'w-full min-h-[38px] px-2.5 py-1.5 rounded-xl hover:bg-[#F2E9D6] flex items-center gap-2 text-xs font-bold text-[#2B241A] text-left cursor-pointer transition-colors'
            : `inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D97706]/40 bg-[#FFF8EB] font-bold text-[#92400E] shadow-xs transition-all hover:bg-[#FEF3C7] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
                compact
                  ? 'px-2.5 py-1 text-xs min-h-[36px]'
                  : 'px-4 py-2.5 text-sm min-h-[44px]'
              }`
        }
      >
        <Share2
          className={
            menuItem
              ? 'w-4 h-4 shrink-0 text-[#D97706]'
              : 'w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#D97706]'
          }
        />
        <span className={!menuItem && iconOnlyMobile ? 'hidden lg:inline' : ''}>
          {menuItem ? 'Share Farm' : compact ? 'Share' : 'Share Farm'}
        </span>
      </button>

      {showShareModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-3 sm:p-4"
            onClick={closeShareModal}
            role="dialog"
            aria-modal="true"
            aria-label="Share Ev's Meadowfarm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain touch-pan-y farm-scroll rounded-2xl border border-[#D8CCB4] bg-[#FBF7EE] p-5 sm:p-6 shadow-2xl text-[#2B241A] space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-[var(--font-display)] text-xl font-bold text-[#263A1F]">
                    Share Ev&apos;s Meadowfarm
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#574938]">
                    Send a cozy farm quote or share the URL all by itself.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeShareModal}
                  aria-label="Close share dialog"
                  className="min-h-[36px] min-w-[36px] rounded-xl border border-[#D5C6AA] bg-white flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Mode Switcher: Cozy Quote (Default) vs URL Alone */}
              <div
                role="tablist"
                aria-label="Choose what to share"
                className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#EFE6D4] p-1 border border-[#DFD2B8]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={shareMode === 'quote'}
                  onClick={() => {
                    farmAudio.playSfx('click');
                    setStatusMessage(null);
                    setShareMode('quote');
                  }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    shareMode === 'quote'
                      ? 'bg-white text-[#78350F] shadow-xs border border-[#D97706]/40'
                      : 'text-[#5C4B3A] hover:text-[#2B241A]'
                  }`}
                >
                  <Quote className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                  <span>Cozy Quote</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={shareMode === 'url'}
                  onClick={() => {
                    farmAudio.playSfx('click');
                    setStatusMessage(null);
                    setShareMode('url');
                  }}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    shareMode === 'url'
                      ? 'bg-white text-[#1E4E24] shadow-xs border border-[#2D5A27]/40'
                      : 'text-[#5C4B3A] hover:text-[#2B241A]'
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5 text-[#2D5A27] shrink-0" />
                  <span>URL Alone</span>
                </button>
              </div>

              {statusMessage && (
                <div className="rounded-xl border border-[#A7D7A0] bg-[#ECF8E9] px-3.5 py-2 text-xs font-bold text-[#15803D] inline-flex items-center gap-2 w-full">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {shareMode === 'quote' ? (
                /* Primary Option: Cozy Quote */
                <div className="rounded-xl border border-[#E5D2B0] bg-white p-3.5 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {cozyQuotePresets.map((preset) => {
                      const active = selectedPresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectPreset(preset.id, preset.text)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#FEF3C7] text-[#92400E] border border-[#D97706]/60'
                              : 'bg-[#F7F1E3] text-[#5C4B3A] border border-[#E3D7C1] hover:bg-[#EFE6D4]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <textarea
                    rows={3}
                    value={customQuote}
                    onChange={(e) => {
                      setSelectedPresetId('custom');
                      setCustomQuote(e.target.value);
                    }}
                    aria-label="Cozy farm quote to share"
                    placeholder="Write your own cozy farm quote..."
                    className="w-full rounded-xl border border-[#D5C6AA] bg-[#FAF6EC] px-3 py-2 text-xs text-[#2B241A] leading-relaxed select-text resize-none focus:outline-none focus:border-[#D97706]"
                  />

                  <label className="flex items-center justify-between gap-2 rounded-xl border border-[#E7DCC7] bg-[#FBF7EE] px-3 py-2 text-xs font-bold text-[#4A3D2C] cursor-pointer">
                    <span className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={includeUrlWithQuote}
                        onChange={(e) => {
                          farmAudio.playSfx('click');
                          setIncludeUrlWithQuote(e.target.checked);
                        }}
                        className="h-4 w-4 rounded accent-[#2D5A27] cursor-pointer"
                      />
                      <span>Include app URL with quote</span>
                    </span>
                    <span className="text-[11px] font-semibold text-[#6B5B4A]">
                      {includeUrlWithQuote ? 'Quote + URL' : 'Quote Only'}
                    </span>
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleShareCozyQuote}
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{includeUrlWithQuote ? 'Share Quote' : 'Share Quote Only'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyCozyQuote}
                      className="min-h-[42px] px-3 py-2 rounded-xl border border-[#D97706]/40 bg-[#FFF8EB] hover:bg-[#FEF3C7] text-xs font-bold text-[#92400E] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span>Copy</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Second Option: URL Alone */
                <div className="rounded-xl border border-[#DFD2B8] bg-white p-3.5 space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#263A1F]">
                      <Link2 className="w-4 h-4 text-[#2D5A27] shrink-0" />
                      <span>Share URL Alone</span>
                    </div>
                    <p className="text-[11px] text-[#6B5B4A]">
                      Sends just the clean app link with no extra message or quote.
                    </p>
                  </div>

                  <input
                    id="share-farm-url-input"
                    type="text"
                    readOnly
                    value={shareUrl}
                    onFocus={(e) => e.currentTarget.select()}
                    aria-label="Farm App URL"
                    className="w-full rounded-xl border border-[#D5C6AA] bg-[#FAF6EC] px-3 py-2 text-xs font-[var(--font-mono)] text-[#2B241A] select-text"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleShareLinkOnly}
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-[#2D5A27] hover:bg-[#23481E] text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Share URL</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyLinkOnly}
                      className="min-h-[42px] px-3 py-2 rounded-xl border border-[#2D5A27]/35 bg-[#ECF8E9] hover:bg-[#DCEFD7] text-xs font-bold text-[#1E4E24] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span>Copy URL</span>
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={closeShareModal}
                className="w-full min-h-[42px] rounded-xl border border-[#D5C6AA] bg-[#F4ECDC] px-4 py-2 text-xs font-bold text-[#4A3D2C] hover:bg-[#EAE0CB] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>,
          document.body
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
