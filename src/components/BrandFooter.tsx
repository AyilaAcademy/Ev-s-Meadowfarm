import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Inbox,
  Mail,
  MessageSquare,
  Send,
  Trash2,
  X,
} from 'lucide-react';

const CONTACT_MESSAGES_KEY = 'evs_meadowfarm_contact_messages_v1';

export interface ContactMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  topic: 'Game Feedback' | 'Question' | 'Feature Idea' | 'Report an Issue' | 'Say Hello';
  message: string;
  farmContext: string;
  createdAt: string;
}

const TOPICS: ContactMessage['topic'][] = [
  'Game Feedback',
  'Feature Idea',
  'Question',
  'Report an Issue',
  'Say Hello',
];

function loadContactMessages(): ContactMessage[] {
  try {
    const raw = localStorage.getItem(CONTACT_MESSAGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveContactMessages(messages: ContactMessage[]): void {
  try {
    localStorage.setItem(CONTACT_MESSAGES_KEY, JSON.stringify(messages));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/**
 * Faithful brushed metallic gold vector recreation of the AyilaAcademy Inc. logo
 * (interlocking geometric gold monogram + serif "AyilaAcademy Inc." wordmark).
 */
export const AyilaAcademyLogo: React.FC<{
  className?: string;
  compact?: boolean;
}> = ({ className = 'h-12 w-auto', compact = false }) => {
  const uid = compact ? 'aaCompact' : 'aaFull';

  return (
    <svg
      viewBox={compact ? '0 0 220 120' : '0 0 260 158'}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="AyilaAcademy Inc. Logo"
    >
      <defs>
        <linearGradient id={`${uid}-gold`} x1="12" y1="12" x2="235" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9C7530" />
          <stop offset="22%" stopColor="#D7B257" />
          <stop offset="46%" stopColor="#B88E3B" />
          <stop offset="72%" stopColor="#F4DC82" />
          <stop offset="88%" stopColor="#FFF0A8" />
          <stop offset="100%" stopColor="#C19740" />
        </linearGradient>
        <linearGradient id={`${uid}-bevel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF5C2" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#C99E42" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#704E18" stopOpacity="0.8" />
        </linearGradient>
        <filter id={`${uid}-shadow`} x="-10%" y="-10%" width="124%" height="128%">
          <feDropShadow dx="1.5" dy="2.5" stdDeviation="1.8" floodColor="#2B241A" floodOpacity="0.28" />
        </filter>
      </defs>

      <g
        transform={compact ? 'translate(8, 2) scale(0.92)' : 'translate(18, 6)'}
        filter={`url(#${uid}-shadow)`}
      >
        {/* Back tall vertical pillar & sweeping diagonal bridge (interlocking N-bar behind left A) */}
        <path
          d="M60 10 H74 L152 104 V42 H164 V116 H144 L72 28 V116 H60 V10 Z"
          fill={`url(#${uid}-gold)`}
          stroke={`url(#${uid}-bevel)`}
          strokeWidth="1.2"
          strokeLinejoin="miter"
        />

        {/* Right A (outer legs + crossbar interlocking over the diagonal bridge) */}
        <path
          d="M161 19 H171 L218 116 H204 L166 36 L128 116 H114 L161 19 Z"
          fill={`url(#${uid}-gold)`}
          stroke={`url(#${uid}-bevel)`}
          strokeWidth="1.2"
          strokeLinejoin="miter"
        />
        <rect
          x="133"
          y="78"
          width="66"
          height="10.5"
          fill={`url(#${uid}-gold)`}
          stroke={`url(#${uid}-bevel)`}
          strokeWidth="1.1"
        />

        {/* Left A (foreground left A interlocking cleanly across the vertical pillar) */}
        <path
          d="M53 19 H63 L110 116 H96 L58 36 L20 116 H6 L53 19 Z"
          fill={`url(#${uid}-gold)`}
          stroke={`url(#${uid}-bevel)`}
          strokeWidth="1.2"
          strokeLinejoin="miter"
        />
        <rect
          x="25"
          y="78"
          width="66"
          height="10.5"
          fill={`url(#${uid}-gold)`}
          stroke={`url(#${uid}-bevel)`}
          strokeWidth="1.1"
        />

        {/* Subtle inner vertical highlight seams matching embossed gold finish */}
        <path
          d="M60.5 11.5 V114.5 M58 21 L95 114.5 M166 21 L203 114.5"
          stroke="#FFF6C8"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
      </g>

      {!compact && (
        <text
          x="130"
          y="147"
          textAnchor="middle"
          fill={`url(#${uid}-gold)`}
          stroke="#7A561D"
          strokeWidth="0.45"
          filter={`url(#${uid}-shadow)`}
          style={{
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontWeight: 600,
            fontSize: '24px',
            letterSpacing: '0.015em',
          }}
        >
          AyilaAcademy Inc.
        </text>
      )}
    </svg>
  );
};

interface BrandFooterBarProps {
  variant?: 'title' | 'game';
  onOpenContact: () => void;
}

export const BrandFooterBar: React.FC<BrandFooterBarProps> = ({
  variant = 'game',
  onOpenContact,
}) => {
  if (variant === 'title') {
    return (
      <footer className="w-full rounded-2xl border border-[#DFD2B8]/90 bg-[#FBF7EE]/95 px-4 py-2.5 shadow-md text-[#2B241A]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="rounded-xl bg-white border border-[#E6DAC2] px-2 py-1 shadow-xs shrink-0">
              <AyilaAcademyLogo className="h-10 sm:h-11 w-auto" />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F] truncate">
                AyilaAcademy Inc.
              </div>
              <div className="text-xs font-semibold text-[#6B5B4A] truncate">
                Created by Ashley Ragland
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenContact}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#C9B38A] bg-[#F4ECDC] text-xs font-bold text-[#263A1F] hover:bg-[#EAE0CB] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <MessageSquare className="w-4 h-4 text-[#2D5A27]" />
            <span>Contact Us</span>
          </button>
        </div>
      </footer>
    );
  }

  return (
    <footer className="shrink-0 z-20 border-t border-[#E4D7BE] bg-[#F4ECDC] px-2.5 sm:px-4 py-0.5 text-[#2B241A]">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="rounded bg-white border border-[#E2D6BE] px-1 py-0.5 shrink-0">
            <AyilaAcademyLogo compact className="h-4 w-auto" />
          </div>
          <div className="flex flex-wrap items-baseline gap-x-1.5 text-[10px] sm:text-[11px] leading-tight min-w-0 truncate">
            <span className="font-bold text-[#263A1F]">AyilaAcademy Inc.</span>
            <span className="text-[#8C7B68]" aria-hidden="true">·</span>
            <span className="font-semibold text-[#5C4B3A] truncate">Ashley Ragland</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenContact}
          className="min-h-[24px] px-2 py-0.5 rounded-md border border-[#D5C6AA] bg-[#FBF7EE] text-[10px] sm:text-[11px] font-bold text-[#263A1F] hover:bg-[#EFE6D4] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <MessageSquare className="w-3 h-3 text-[#2D5A27]" />
          <span>Contact Us</span>
        </button>
      </div>
    </footer>
  );
};

interface ContactUsModalProps {
  defaultSenderName?: string;
  farmContext?: string;
  onClose: () => void;
}

export const ContactUsModal: React.FC<ContactUsModalProps> = ({
  defaultSenderName = '',
  farmContext = "Ev's Meadowfarm",
  onClose,
}) => {
  const [tab, setTab] = useState<'write' | 'inbox'>('write');
  const [messages, setMessages] = useState<ContactMessage[]>(() => loadContactMessages());

  const [senderName, setSenderName] = useState(defaultSenderName);
  const [senderEmail, setSenderEmail] = useState('');
  const [topic, setTopic] = useState<ContactMessage['topic']>('Game Feedback');
  const [messageText, setMessageText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [lastSent, setLastSent] = useState<ContactMessage | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    saveContactMessages(messages);
  }, [messages]);

  const formatMessageText = (msg: ContactMessage) => {
    const dateStr = new Date(msg.createdAt).toLocaleString();
    return [
      `To: Ashley Ragland — AyilaAcademy Inc.`,
      `Game: Ev's Meadowfarm (${msg.farmContext})`,
      `Topic: ${msg.topic}`,
      `From: ${msg.senderName}${msg.senderEmail ? ` (${msg.senderEmail})` : ''}`,
      `Date: ${dateStr}`,
      ``,
      msg.message,
    ].join('\n');
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedName = senderName.trim();
    const trimmedBody = messageText.trim();
    if (!trimmedName) {
      setError('Please enter your name so Ashley knows who wrote!');
      return;
    }
    if (trimmedBody.length < 4) {
      setError('Please write a short message about the game before sending.');
      return;
    }

    const entry: ContactMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderName: trimmedName,
      senderEmail: senderEmail.trim(),
      topic,
      message: trimmedBody,
      farmContext,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [entry, ...prev]);
    setLastSent(entry);
    setMessageText('');
  };

  const handleDeleteMessage = (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const buildMailtoHref = (msg: ContactMessage) => {
    const subject = encodeURIComponent(`Ev's Meadowfarm (${msg.topic}) — Message for Ashley Ragland`);
    const body = encodeURIComponent(formatMessageText(msg));
    return `mailto:?subject=${subject}&body=${body}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-3 sm:p-6">
      <div className="w-full max-w-2xl max-h-[90dvh] flex flex-col rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] shadow-2xl text-[#2B241A] overflow-hidden">
        {/* Header with AyilaAcademy Inc. Brand */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[#E5D9C3] bg-[#F4ECDC]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="rounded-xl bg-white border border-[#E2D6BE] px-2 py-1 shadow-xs shrink-0">
              <AyilaAcademyLogo className="h-11 w-auto" />
            </div>
            <div className="min-w-0">
              <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#263A1F] leading-tight">
                Contact Us · AyilaAcademy Inc.
              </h2>
              <p className="text-xs font-semibold text-[#6B5B4A]">
                Messages about Ev&apos;s Meadowfarm for Ashley Ragland
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Contact Us"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-navigation: Write Message vs Saved Messages Inbox */}
        <div className="shrink-0 flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-[#FAF5EA] border-b border-[#E8DEC8]">
          <button
            type="button"
            onClick={() => {
              setTab('write');
              setLastSent(null);
            }}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              tab === 'write'
                ? 'bg-[#2D5A27] text-white'
                : 'border border-[#D5C6AA] bg-white text-[#4A3D2C] hover:bg-[#F3EBD8]'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Write a Message</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('inbox')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              tab === 'inbox'
                ? 'bg-[#2D5A27] text-white'
                : 'border border-[#D5C6AA] bg-white text-[#4A3D2C] hover:bg-[#F3EBD8]'
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>Saved Messages ({messages.length})</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 sm:p-5">
          {tab === 'write' ? (
            lastSent ? (
              <div className="rounded-2xl border border-[#BBD9B4] bg-[#F1F8EF] p-5 space-y-4">
                <div>
                  <h3 className="font-[var(--font-display)] text-lg font-bold text-[#263A1F]">
                    Message Saved for Ashley Ragland!
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#3A4D36] leading-relaxed">
                    Your note has been saved in the <strong>AyilaAcademy Inc.</strong> message box on this device (works offline too). You can also copy it or send it right through your email app.
                  </p>
                </div>

                <div className="rounded-xl border border-[#D4E6CF] bg-white p-3.5 text-xs text-[#2B241A] whitespace-pre-line font-medium">
                  {formatMessageText(lastSent)}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(lastSent.id, formatMessageText(lastSent))}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2D5A27] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#23481E] cursor-pointer"
                  >
                    {copiedId === lastSent.id ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                    <span>{copiedId === lastSent.id ? 'Copied!' : 'Copy Message'}</span>
                  </button>

                  <a
                    href={buildMailtoHref(lastSent)}
                    className="min-h-[42px] px-4 py-2 rounded-xl border border-[#C9B38A] bg-white text-[#263A1F] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#F4ECDC]"
                  >
                    <Mail className="w-4 h-4 text-[#D97706]" />
                    <span>Open Email App</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setLastSent(null)}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-bold text-[#5C4B3A] hover:bg-[#E7F3E4] cursor-pointer ml-auto"
                  >
                    Write Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <p className="text-xs sm:text-sm text-[#4A3D2C] leading-relaxed">
                  Have an idea for <strong>Ev&apos;s Meadowfarm</strong>, a question, or a note for <strong>Ashley Ragland</strong> at <strong>AyilaAcademy Inc.</strong>? Send a message below!
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-semibold text-[#5C4B3A]">Your Name *</span>
                    <input
                      type="text"
                      maxLength={40}
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1 w-full rounded-xl border border-[#D5C6AA] bg-white px-3 py-2.5 text-sm font-medium text-[#2B241A] select-text"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-[#5C4B3A]">Email (Optional)</span>
                    <input
                      type="email"
                      maxLength={60}
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="mt-1 w-full rounded-xl border border-[#D5C6AA] bg-white px-3 py-2.5 text-sm font-medium text-[#2B241A] select-text"
                    />
                  </label>
                </div>

                <div>
                  <span className="text-xs font-semibold text-[#5C4B3A]">What is your message about?</span>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {TOPICS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTopic(t)}
                        className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                          topic === t
                            ? 'border-[#2D5A27] bg-[#E7F3E4] text-[#263A1F]'
                            : 'border-[#DFD2B8] bg-white text-[#5C4B3A] hover:bg-[#F5EFE2]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-[#5C4B3A]">
                    Your Message to Ashley Ragland *
                  </span>
                  <textarea
                    rows={4}
                    maxLength={800}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Share your thoughts, favorite part of the farm, or new ideas for Ev's Meadowfarm..."
                    className="mt-1 w-full rounded-xl border border-[#D5C6AA] bg-white px-3 py-2.5 text-sm text-[#2B241A] leading-relaxed select-text resize-y"
                  />
                </label>

                {error && <p className="text-xs font-semibold text-[#B91C1C]">{error}</p>}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-[11px] font-medium text-[#75624E]">
                    Saved locally for offline travel · Easy to copy or email
                  </span>
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2D5A27] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#23481E] transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Message</span>
                  </button>
                </div>
              </form>
            )
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                    Messages for Ashley Ragland
                  </h3>
                  <p className="text-xs text-[#6B5B4A]">
                    Notes left about Ev&apos;s Meadowfarm on this device.
                  </p>
                </div>
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        'all',
                        messages.map((m) => formatMessageText(m)).join('\n\n---\n\n')
                      )
                    }
                    className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[#C9B38A] bg-white text-xs font-bold text-[#263A1F] hover:bg-[#F4ECDC] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedId === 'all' ? (
                      <Check className="w-3.5 h-3.5 text-[#2D5A27]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#2D5A27]" />
                    )}
                    <span>{copiedId === 'all' ? 'All Copied!' : 'Copy All'}</span>
                  </button>
                )}
              </div>

              {messages.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#D5C6AA] bg-[#F6EFE0] p-6 text-center">
                  <p className="text-sm font-semibold text-[#4A3D2C]">No messages saved yet.</p>
                  <p className="mt-1 text-xs text-[#6B5B4A]">
                    Tap &ldquo;Write a Message&rdquo; to leave feedback or say hello to Ashley Ragland at AyilaAcademy Inc.!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-[#DFD2B8] bg-white p-3.5 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-bold text-[#263A1F]">{msg.senderName}</span>
                            {msg.senderEmail && (
                              <span className="text-[#6B5B4A]">({msg.senderEmail})</span>
                            )}
                            <span className="font-bold text-[#D97706]">· {msg.topic}</span>
                          </div>
                          <div className="text-[11px] text-[#75624E] mt-0.5">
                            {new Date(msg.createdAt).toLocaleString()} · {msg.farmContext}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, formatMessageText(msg))}
                            title="Copy message"
                            className="p-1.5 rounded-lg text-[#5C4B3A] hover:bg-[#F4ECDC] cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-4 h-4 text-[#2D5A27]" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                          <a
                            href={buildMailtoHref(msg)}
                            title="Open in Email App"
                            className="p-1.5 rounded-lg text-[#5C4B3A] hover:bg-[#F4ECDC]"
                          >
                            <Mail className="w-4 h-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(msg.id)}
                            aria-label="Delete message"
                            className="p-1.5 rounded-lg text-[#8C6E52] hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-[#2B241A] leading-relaxed whitespace-pre-line">
                        {msg.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
