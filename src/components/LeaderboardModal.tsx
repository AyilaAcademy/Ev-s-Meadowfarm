import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeftRight,
  Check,
  Coins,
  Copy,
  Eye,
  Gift,
  LogIn,
  Medal,
  Package,
  RefreshCw,
  Send,
  Share2,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { PRODUCTS } from '../game/data';
import { buildPlayerLeaderboardEntry } from '../game/engine';
import { getCoFarmerCodeForFarm, getCoFarmerFarmKey } from '../game/coFarmers';
import {
  CoFarmerFarmShowcase,
  CoFarmerLinkRecord,
  CoFarmerOfferKind,
  CoFarmerRequestKind,
  CoFarmerTradeRecord,
  FarmState,
  LeaderboardEntry,
  ProductId,
  SavedProfileSummary,
} from '../game/types';
import { AuthNoticeBanner, AuthNoticeInfo } from './AuthNoticeBanner';
import { FarmerAvatarBadge } from './FarmIcons';

export interface TradeDraftPayload {
  toFarmKey: string;
  toOwnerId: string;
  toFarmerName: string;
  toFarmName: string;
  offerKind: CoFarmerOfferKind;
  offerItemId: ProductId | 'none';
  offerQty: number;
  requestKind: CoFarmerRequestKind;
  requestItemId: ProductId | 'none';
  requestQty: number;
}

interface LeaderboardModalProps {
  state: FarmState | null;
  profileSummaries?: SavedProfileSummary[];
  authUser: User | null;
  authBusy: boolean;
  authNotice?: AuthNoticeInfo | null;
  onSignInGoogle: () => void;
  onSignInGoogleRedirect?: () => void;
  onDismissAuthNotice?: () => void;
  neighbors: LeaderboardEntry[];
  coFarmerLinks: CoFarmerLinkRecord[];
  coFarmerFarms: Record<string, CoFarmerFarmShowcase>;
  coFarmerTrades: CoFarmerTradeRecord[];
  initialSubTab?: 'cofarmers' | 'trades' | 'board';
  initialTradeTargetKey?: string | null;
  onAddCoFarmerByCode: (rawCode: string) => Promise<{ ok: boolean; message: string }>;
  onRemoveCoFarmer: (link: CoFarmerLinkRecord, name: string) => Promise<void>;
  onVisitCoFarmerFarm: (farmKey: string) => void;
  onSwitchProfile?: (profileId: string) => void;
  onSendTradeOffer: (payload: TradeDraftPayload) => Promise<{ ok: boolean; message: string }>;
  onAcceptTrade: (trade: CoFarmerTradeRecord) => Promise<void>;
  onDeclineTrade: (trade: CoFarmerTradeRecord) => Promise<void>;
  onCancelTrade: (trade: CoFarmerTradeRecord) => Promise<void>;
  onClose?: () => void;
  asScreen?: boolean;
}

const ALL_PRODUCT_IDS = Object.keys(PRODUCTS) as ProductId[];

function formatTradeSide(
  kind: CoFarmerOfferKind | CoFarmerRequestKind,
  itemId: ProductId | 'none',
  qty: number
): string {
  if (kind === 'gift') return 'Free Gift';
  if (kind === 'coins') return `$${qty.toLocaleString()} coins`;
  const meta = itemId !== 'none' ? PRODUCTS[itemId] : null;
  return `${qty} ${meta ? meta.name : itemId}`;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  state,
  profileSummaries = [],
  authUser,
  authBusy,
  authNotice,
  onSignInGoogle,
  onSignInGoogleRedirect,
  onDismissAuthNotice,
  neighbors,
  coFarmerLinks,
  coFarmerFarms,
  coFarmerTrades,
  initialSubTab = 'cofarmers',
  initialTradeTargetKey = null,
  onAddCoFarmerByCode,
  onRemoveCoFarmer,
  onVisitCoFarmerFarm,
  onSwitchProfile,
  onSendTradeOffer,
  onAcceptTrade,
  onDeclineTrade,
  onCancelTrade,
  onClose,
  asScreen = false,
}) => {
  const [subTab, setSubTab] = useState<'cofarmers' | 'trades' | 'board'>(initialSubTab);
  const [codeInput, setCodeInput] = useState('');
  const [connectBusy, setConnectBusy] = useState(false);
  const [connectFeedback, setConnectFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmRemoveLinkId, setConfirmRemoveLinkId] = useState<string | null>(null);
  const [connectingFamilyId, setConnectingFamilyId] = useState<string | null>(null);

  // Trade composer state
  const [tradeTargetKey, setTradeTargetKey] = useState<string>(initialTradeTargetKey || '');
  const [offerKind, setOfferKind] = useState<CoFarmerOfferKind>('item');
  const [offerItemId, setOfferItemId] = useState<ProductId>('strawberries');
  const [offerQty, setOfferQty] = useState<number>(2);
  const [requestKind, setRequestKind] = useState<CoFarmerRequestKind>('item');
  const [requestItemId, setRequestItemId] = useState<ProductId>('eggs');
  const [requestQty, setRequestQty] = useState<number>(2);
  const [tradeBusy, setTradeBusy] = useState(false);
  const [tradeFeedback, setTradeFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [actionTradeId, setActionTradeId] = useState<string | null>(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (initialTradeTargetKey) {
      setTradeTargetKey(initialTradeTargetKey);
      setSubTab('trades');
    }
  }, [initialTradeTargetKey]);

  // Keep a valid default target selected whenever Co-Farmers list loads
  useEffect(() => {
    if (coFarmerLinks.length === 0) {
      setTradeTargetKey('');
      return;
    }
    const stillExists = coFarmerLinks.some((l) => l.coFarmerFarmKey === tradeTargetKey);
    if (!stillExists) {
      setTradeTargetKey(coFarmerLinks[0].coFarmerFarmKey);
    }
  }, [coFarmerLinks, tradeTargetKey]);

  // Default offered item to something the player actually has in their Barn
  const ownedBarnItems = useMemo(() => {
    if (!state) return [];
    return ALL_PRODUCT_IDS.filter((id) => (state.barn[id] || 0) > 0);
  }, [state]);

  useEffect(() => {
    if (offerKind === 'item' && ownedBarnItems.length > 0 && !ownedBarnItems.includes(offerItemId)) {
      setOfferItemId(ownedBarnItems[0]);
    }
  }, [offerKind, ownedBarnItems, offerItemId]);

  const myFarmKey = useMemo(
    () =>
      authUser && authUser.emailVerified && state
        ? getCoFarmerFarmKey(authUser.uid, state.profile.id)
        : '',
    [authUser, state]
  );

  const myCoFarmerCode = useMemo(
    () =>
      authUser && authUser.emailVerified && state
        ? getCoFarmerCodeForFarm(authUser.uid, state.profile.id)
        : '',
    [authUser, state]
  );

  const siblingProfiles = useMemo(() => {
    if (!authUser || !authUser.emailVerified || !state) return [];
    return profileSummaries
      .filter((p) => p.id !== state.profile.id)
      .map((p) => {
        const farmKey = getCoFarmerFarmKey(authUser.uid, p.id);
        const code = getCoFarmerCodeForFarm(authUser.uid, p.id);
        const isConnected = coFarmerLinks.some((l) => l.coFarmerFarmKey === farmKey);
        return { ...p, farmKey, code, isConnected };
      });
  }, [authUser, state, profileSummaries, coFarmerLinks]);

  const playerEntry = useMemo(
    () => (state ? buildPlayerLeaderboardEntry(state) : null),
    [state]
  );

  const incomingPendingTrades = useMemo(
    () =>
      myFarmKey
        ? coFarmerTrades.filter((t) => t.toFarmKey === myFarmKey && t.status === 'pending')
        : [],
    [myFarmKey, coFarmerTrades]
  );

  const outgoingPendingTrades = useMemo(
    () =>
      myFarmKey
        ? coFarmerTrades.filter((t) => t.fromFarmKey === myFarmKey && t.status === 'pending')
        : [],
    [myFarmKey, coFarmerTrades]
  );

  const pastTrades = useMemo(
    () => coFarmerTrades.filter((t) => t.status !== 'pending').slice(0, 10),
    [coFarmerTrades]
  );

  const rankedList = useMemo(() => {
    const entries: (LeaderboardEntry & { coFarmerFarmKey?: string; isCoFarmer?: boolean })[] = [
      ...neighbors.filter((n) => n.isNeighbor),
    ];

    coFarmerLinks.forEach((link) => {
      const live = coFarmerFarms[link.coFarmerFarmKey];
      entries.push({
        id: `cofarmer-${link.coFarmerFarmKey}`,
        coFarmerFarmKey: link.coFarmerFarmKey,
        isCoFarmer: true,
        farmerName: live?.farmerName ?? link.coFarmerName,
        farmName: live?.farmName ?? link.coFarmName,
        avatarId: live?.avatarId ?? link.coFarmerAvatarId,
        score: live?.score ?? 0,
        cropsHarvested: live?.cropsHarvested ?? 0,
        machinesUnlocked: live?.machinesUnlocked ?? 0,
        animalsOwned: live?.animalsOwned ?? 0,
        dayLabel: live?.dayLabel ?? 'Synced Co-Farmer',
      });
    });

    if (playerEntry) {
      entries.push(playerEntry);
    }

    return entries.sort((a, b) => b.score - a.score);
  }, [neighbors, coFarmerLinks, coFarmerFarms, playerEntry]);

  const handleCopyText = async (key: string, text: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2200);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim() || connectBusy) return;
    setConnectBusy(true);
    setConnectFeedback(null);
    try {
      const result = await onAddCoFarmerByCode(codeInput);
      setConnectFeedback(result);
      if (result.ok) {
        setCodeInput('');
      }
    } finally {
      setConnectBusy(false);
    }
  };

  const handleQuickConnectFamily = async (profileId: string, code: string) => {
    if (connectingFamilyId || connectBusy) return;
    setConnectingFamilyId(profileId);
    setConnectFeedback(null);
    try {
      const result = await onAddCoFarmerByCode(code);
      setConnectFeedback(result);
    } finally {
      setConnectingFamilyId(null);
    }
  };

  const handleOpenTradeForCoFarmer = (farmKey: string) => {
    setTradeTargetKey(farmKey);
    setTradeFeedback(null);
    setSubTab('trades');
  };

  const handleSendOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state || !authUser || !tradeTargetKey || tradeBusy) return;
    const targetLink = coFarmerLinks.find((l) => l.coFarmerFarmKey === tradeTargetKey);
    if (!targetLink) return;
    const liveTarget = coFarmerFarms[tradeTargetKey];

    setTradeBusy(true);
    setTradeFeedback(null);
    try {
      const result = await onSendTradeOffer({
        toFarmKey: targetLink.coFarmerFarmKey,
        toOwnerId: targetLink.coFarmerOwnerId,
        toFarmerName: liveTarget?.farmerName ?? targetLink.coFarmerName,
        toFarmName: liveTarget?.farmName ?? targetLink.coFarmName,
        offerKind,
        offerItemId: offerKind === 'coins' ? 'none' : offerItemId,
        offerQty: Math.max(1, Math.floor(offerQty)),
        requestKind,
        requestItemId: requestKind === 'item' ? requestItemId : 'none',
        requestQty: requestKind === 'gift' ? 0 : Math.max(1, Math.floor(requestQty)),
      });
      setTradeFeedback(result);
    } finally {
      setTradeBusy(false);
    }
  };

  const canAffordIncoming = (trade: CoFarmerTradeRecord): boolean => {
    if (!state) return false;
    if (trade.requestKind === 'gift') return true;
    if (trade.requestKind === 'coins') return state.coins >= trade.requestQty;
    if (trade.requestItemId === 'none') return false;
    return (state.barn[trade.requestItemId] || 0) >= trade.requestQty;
  };

  const maxOfferQty = useMemo(() => {
    if (!state) return 1;
    if (offerKind === 'coins') return Math.max(1, Math.min(50000, Math.floor(state.coins)));
    return Math.max(1, Math.min(500, state.barn[offerItemId] || 0));
  }, [state, offerKind, offerItemId]);

  const canAffordDraftOffer = useMemo(() => {
    if (!state) return false;
    if (offerKind === 'coins') return offerQty >= 1 && state.coins >= offerQty;
    return offerQty >= 1 && (state.barn[offerItemId] || 0) >= offerQty;
  }, [state, offerKind, offerItemId, offerQty]);

  const isSignedIn = Boolean(authUser && authUser.emailVerified);

  const body = (
    <div
      className={
        asScreen
          ? 'w-full h-full flex flex-col bg-[#FBF7EE] text-[#2B241A] overflow-hidden'
          : 'w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] shadow-2xl text-[#2B241A] overflow-hidden'
      }
    >
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-2 sm:py-2.5 border-b border-[#E5D9C3] bg-[#F4ECDC]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#D97706] text-white flex items-center justify-center shrink-0">
            <Users className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-[var(--font-display)] text-base sm:text-xl font-bold text-[#263A1F] truncate">
              Co-Farmers &amp; Valley Board
            </h2>
            <p className="hidden sm:block text-xs font-medium text-[#6B5B4A] truncate">
              Sync farms, visit Co-Farmers, leave porch gifts, and trade goods or coins
            </p>
          </div>
        </div>

        {!asScreen && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Co-Farmers"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Main Scrollable Content (includes sub-navigation bar so it scrolls away cleanly) */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-3 sm:p-5">
        <div className="max-w-5xl mx-auto space-y-4">
          {/* Sub-navigation bar — scrolls away with content */}
          <div className="grid grid-cols-3 gap-2 pb-3 border-b border-[#E8DEC8]">
            <button
              type="button"
              onClick={() => setSubTab('cofarmers')}
              className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                subTab === 'cofarmers'
                  ? 'bg-[#2D5A27] text-white shadow-sm'
                  : 'bg-white border border-[#DFD2B8] text-[#4A3D2C] hover:bg-[#F3EBD8]'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span className="truncate">Co-Farmers ({coFarmerLinks.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('trades')}
              className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                subTab === 'trades'
                  ? 'bg-[#D97706] text-white shadow-sm'
                  : 'bg-white border border-[#DFD2B8] text-[#4A3D2C] hover:bg-[#F3EBD8]'
              }`}
            >
              <ArrowLeftRight className="w-4 h-4 shrink-0" />
              <span className="truncate">Trading Post</span>
              {incomingPendingTrades.length > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[11px] font-[var(--font-mono)] font-bold ${
                    subTab === 'trades' ? 'bg-white text-[#B45309]' : 'bg-[#FEF3C7] text-[#B45309]'
                  }`}
                >
                  {incomingPendingTrades.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSubTab('board')}
              className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                subTab === 'board'
                  ? 'bg-[#2D5A27] text-white shadow-sm'
                  : 'bg-white border border-[#DFD2B8] text-[#4A3D2C] hover:bg-[#F3EBD8]'
              }`}
            >
              <Trophy className="w-4 h-4 shrink-0" />
              <span className="truncate">Valley Board</span>
            </button>
          </div>
          {/* SIGN-IN PROMPT (if guest on Co-Farmers or Trades tab) */}
          {!isSignedIn && (subTab === 'cofarmers' || subTab === 'trades') && (
            <div className="rounded-2xl border border-[#D5C6AA] bg-white p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                    Sign in with Google to Sync Co-Farmers Live
                  </h3>
                  <p className="text-xs text-[#574938] leading-relaxed max-w-xl">
                    When you sign in, you get your own short Co-Farmer Code. Connecting once syncs BOTH farmers automatically so you can trade crops, animal products, and coins or visit each other&apos;s live farms!
                  </p>
                </div>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onSignInGoogle}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2D5A27] text-white text-xs sm:text-sm font-bold hover:bg-[#23481E] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{authBusy ? 'Signing In...' : 'Sign In with Google'}</span>
                </button>
              </div>
              {authNotice && onDismissAuthNotice && (
                <AuthNoticeBanner
                  notice={authNotice}
                  authBusy={authBusy}
                  onTryRedirect={onSignInGoogleRedirect}
                  onDismiss={onDismissAuthNotice}
                />
              )}
            </div>
          )}

          {/* TAB 1: CO-FARMERS */}
          {subTab === 'cofarmers' && (
            <>
              {/* Connected Co-Farmers List — Shown FIRST at the top! */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F]">
                    {state ? `${state.profile.farmerName}'s Synced Co-Farmers` : 'Your Synced Co-Farmers'}
                  </h3>
                  {isSignedIn && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2D5A27]">
                      <RefreshCw className="w-3 h-3" />
                      <span>Live two-way sync active</span>
                    </span>
                  )}
                </div>

                {coFarmerLinks.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#D5C6AA] bg-white p-5 text-center space-y-1.5">
                    <p className="text-sm font-bold text-[#263A1F]">No Co-Farmers connected yet</p>
                    <p className="text-xs text-[#6B5B4A] max-w-md mx-auto">
                      Share your <span className="font-[var(--font-mono)] font-bold">CF-...</span> code below with Eva or another farmer — once connected, you can visit each other&apos;s farms, leave porch gifts, and trade harvests anytime!
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {coFarmerLinks.map((link) => {
                      const live = coFarmerFarms[link.coFarmerFarmKey];
                      const displayName = live?.farmerName ?? link.coFarmerName;
                      const displayFarm = live?.farmName ?? link.coFarmName;
                      const displayAvatar = live?.avatarId ?? link.coFarmerAvatarId;
                      const isConfirmingRemove = confirmRemoveLinkId === link.linkId;

                      return (
                        <div
                          key={link.linkId}
                          className="rounded-2xl border border-[#DFD2B8] bg-white p-4 shadow-xs flex flex-col justify-between gap-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <FarmerAvatarBadge avatarId={displayAvatar} className="w-11 h-11 shrink-0" />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm font-bold text-[#263A1F] truncate">
                                    {displayName}
                                  </span>
                                  <span className="font-[var(--font-mono)] text-[10px] font-bold text-[#75624E] bg-[#F5EFE2] px-1.5 py-0.5 rounded">
                                    {link.coFarmerCode}
                                  </span>
                                </div>
                                <div className="text-xs font-semibold text-[#6B5B4A] truncate">
                                  {displayFarm}
                                </div>
                                <div className="text-[11px] text-[#75624E] mt-0.5">
                                  {live
                                    ? `${live.dayLabel} · Lv.${live.level} · ${live.cropsHarvested} crops · ${live.animalsOwned} animals`
                                    : 'Waiting for farm sync...'}
                                </div>
                              </div>
                            </div>

                            {live && (
                              <div className="text-right shrink-0">
                                <div className="font-[var(--font-mono)] text-sm font-bold text-[#263A1F] tabular-nums">
                                  {live.score.toLocaleString()}
                                </div>
                                <div className="text-[10px] font-semibold text-[#75624E]">Score</div>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFE6D4]">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={!live}
                                onClick={() => onVisitCoFarmerFarm(link.coFarmerFarmKey)}
                                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#2D5A27] text-white text-xs font-bold hover:bg-[#23481E] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>View Farm</span>
                              </button>
                              <button
                                type="button"
                                disabled={!state}
                                onClick={() => handleOpenTradeForCoFarmer(link.coFarmerFarmKey)}
                                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#D97706] text-white text-xs font-bold hover:bg-[#B45309] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
                              >
                                <ArrowLeftRight className="w-3.5 h-3.5" />
                                <span>Trade</span>
                              </button>
                            </div>

                            {isConfirmingRemove ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfirmRemoveLinkId(null);
                                    void onRemoveCoFarmer(link, displayName);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-[#B91C1C] text-white text-[11px] font-bold hover:bg-[#991B1B] cursor-pointer"
                                >
                                  Remove
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveLinkId(null)}
                                  className="px-2 py-1 rounded-lg border border-[#D5C6AA] text-[11px] font-bold text-[#5C4B3A] cursor-pointer"
                                >
                                  Keep
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveLinkId(link.linkId)}
                                aria-label={`Remove Co-Farmer ${displayName}`}
                                title="Remove Co-Farmer"
                                className="p-2 rounded-lg text-[#8C6E52] hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {isSignedIn && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Share Active Profile's Co-Farmer Code */}
                  <div className="rounded-2xl border border-[#DFD2B8] bg-[#FAF5EA] p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#263A1F] min-w-0">
                        <Share2 className="w-4 h-4 text-[#2D5A27] shrink-0" />
                        <span className="truncate">
                          {state ? `${state.profile.farmerName}'s Co-Farmer Code` : 'Your Co-Farmer Code'}
                        </span>
                      </div>
                      {state && (
                        <span className="text-[11px] font-semibold text-[#6B5B4A] bg-white border border-[#E5D9C3] px-2 py-0.5 rounded-lg truncate max-w-[140px]">
                          {state.profile.farmName}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#574938] leading-relaxed">
                      Every farmer profile gets its own unique code — even when family members (like Eva &amp; KK) share one Google account! Connecting once syncs both farms live.
                    </p>
                    {!state ? (
                      <p className="text-xs font-semibold text-[#B45309]">
                        Open or create a farm profile first to get its Co-Farmer Code.
                      </p>
                    ) : (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value={myCoFarmerCode}
                          aria-label="Your Co-Farmer Code"
                          className="flex-1 min-w-0 rounded-xl border border-[#D5C6AA] bg-white px-3 py-2 font-[var(--font-mono)] text-base font-bold tracking-wider text-[#263A1F]"
                        />
                        <button
                          type="button"
                          onClick={() => void handleCopyText('mine', myCoFarmerCode)}
                          className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#2D5A27] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#23481E] cursor-pointer whitespace-nowrap"
                        >
                          {copiedKey === 'mine' ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedKey === 'mine' ? 'Copied!' : 'Copy'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Add a Co-Farmer by Code */}
                  <form
                    onSubmit={handleConnectSubmit}
                    className="rounded-2xl border border-[#DFD2B8] bg-[#FAF5EA] p-4 space-y-2.5"
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-[#263A1F]">
                      <UserPlus className="w-4 h-4 text-[#D97706]" />
                      <span>
                        {state ? `Connect a Co-Farmer to ${state.profile.farmerName}` : 'Connect a Co-Farmer'}
                      </span>
                    </div>
                    <p className="text-xs text-[#574938] leading-relaxed">
                      Enter their profile&apos;s <span className="font-[var(--font-mono)] font-bold">CF-XXXXXX</span> code below. Only one of you needs to enter it — both farms sync right away.
                    </p>
                    {!state ? (
                      <p className="text-xs font-semibold text-[#B45309]">
                        Open or create a farm profile first to connect with Co-Farmers.
                      </p>
                    ) : (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={codeInput}
                          onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                          placeholder="CF-7K4M9P"
                          className="flex-1 min-w-0 rounded-xl border border-[#D5C6AA] bg-white px-3 py-2 font-[var(--font-mono)] text-sm font-bold uppercase tracking-wider text-[#2B241A]"
                        />
                        <button
                          type="submit"
                          disabled={connectBusy || !codeInput.trim()}
                          className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#D97706] text-white text-xs font-bold hover:bg-[#B45309] cursor-pointer whitespace-nowrap disabled:opacity-50"
                        >
                          {connectBusy ? 'Syncing...' : 'Add Co-Farmer'}
                        </button>
                      </div>
                    )}
                    {connectFeedback && (
                      <p
                        className={`text-xs font-semibold ${
                          connectFeedback.ok ? 'text-[#2D5A27]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {connectFeedback.message}
                      </p>
                    )}
                  </form>
                </div>
              )}

              {/* Other Family Profiles Sharing This Google Account */}
              {isSignedIn && state && siblingProfiles.length > 0 && (
                <div className="rounded-2xl border border-[#D5C6AA] bg-white p-4 space-y-2.5 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-[var(--font-display)] text-sm font-bold text-[#263A1F]">
                        Other Profiles on This Google Account
                      </h3>
                      <p className="text-[11px] text-[#6B5B4A]">
                        Each family profile has its own separate Co-Farmer Code so they never overwrite each other.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {siblingProfiles.map((sib) => (
                      <div
                        key={sib.id}
                        className="rounded-xl border border-[#E5D9C3] bg-[#FAF5EA] px-3 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FarmerAvatarBadge avatarId={sib.avatarId} className="w-9 h-9 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#263A1F] truncate">
                              {sib.farmerName}
                            </div>
                            <div className="text-[11px] text-[#6B5B4A] truncate">{sib.farmName}</div>
                            <div className="font-[var(--font-mono)] text-[11px] font-bold text-[#2D5A27]">
                              {sib.code}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleCopyText(sib.id, sib.code)}
                            className="min-h-[32px] px-2.5 py-1 rounded-lg border border-[#D5C6AA] bg-white text-[11px] font-bold text-[#4A3D2C] hover:bg-[#EFE6D4] inline-flex items-center gap-1 cursor-pointer"
                          >
                            {copiedKey === sib.id ? (
                              <Check className="w-3 h-3 text-[#2D5A27]" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{copiedKey === sib.id ? 'Copied' : 'Copy'}</span>
                          </button>

                          {sib.isConnected ? (
                            <span className="min-h-[32px] px-2 py-1 rounded-lg bg-[#E6EFE4] text-[#2D5A27] text-[11px] font-bold inline-flex items-center">
                              Synced
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={connectingFamilyId === sib.id}
                              onClick={() => void handleQuickConnectFamily(sib.id, sib.code)}
                              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#D97706] text-white text-[11px] font-bold hover:bg-[#B45309] cursor-pointer disabled:opacity-50"
                            >
                              {connectingFamilyId === sib.id ? '...' : 'Connect'}
                            </button>
                          )}

                          {onSwitchProfile && (
                            <button
                              type="button"
                              onClick={() => onSwitchProfile(sib.id)}
                              title={`Switch to ${sib.farmerName}'s profile`}
                              className="min-h-[32px] px-2 py-1 rounded-lg border border-[#BFD6BA] bg-[#EEF6EC] text-[#2D5A27] text-[11px] font-bold hover:bg-[#DFECDB] cursor-pointer"
                            >
                              Switch
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB 2: TRADING POST */}
          {subTab === 'trades' && isSignedIn && (
            <div className="space-y-5">
              {/* Incoming Trade Offers */}
              <div className="space-y-2.5">
                <h3 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F]">
                  Incoming Trade Offers ({incomingPendingTrades.length})
                </h3>

                {incomingPendingTrades.length === 0 ? (
                  <div className="rounded-2xl border border-[#DFD2B8] bg-white px-4 py-3 text-xs text-[#6B5B4A]">
                    No incoming offers waiting right now. When a Co-Farmer sends you a trade or gift, it will appear here in real time!
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {incomingPendingTrades.map((trade) => {
                      const affordable = canAffordIncoming(trade);
                      const isBusy = actionTradeId === trade.tradeId;
                      const myHaveText =
                        !state || trade.requestKind === 'gift'
                          ? null
                          : trade.requestKind === 'coins'
                          ? `You have $${Math.floor(state.coins).toLocaleString()}`
                          : trade.requestItemId !== 'none'
                          ? `In your Barn: ${state.barn[trade.requestItemId] || 0}`
                          : null;

                      return (
                        <div
                          key={trade.tradeId}
                          className="rounded-2xl border-2 border-[#F59E0B]/60 bg-[#FFFBEB] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="text-xs font-bold text-[#92400E]">
                              From {trade.fromFarmerName} ({trade.fromFarmName})
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#263A1F]">
                              <span className="px-2.5 py-1 rounded-lg bg-[#E6EFE4] text-[#2D5A27]">
                                You receive: {formatTradeSide(trade.offerKind, trade.offerItemId, trade.offerQty)}
                              </span>
                              <ArrowLeftRight className="w-4 h-4 text-[#8C6E52]" />
                              <span className="px-2.5 py-1 rounded-lg bg-white border border-[#DFD2B8] text-[#4A3D2C]">
                                {trade.requestKind === 'gift'
                                  ? 'Free Gift!'
                                  : `You give: ${formatTradeSide(trade.requestKind, trade.requestItemId, trade.requestQty)}`}
                              </span>
                            </div>
                            {myHaveText && (
                              <div className={`text-[11px] font-semibold ${affordable ? 'text-[#2D5A27]' : 'text-[#B91C1C]'}`}>
                                {myHaveText} {!affordable && '— not enough yet'}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={!affordable || isBusy || !state}
                              onClick={async () => {
                                setActionTradeId(trade.tradeId);
                                try {
                                  await onAcceptTrade(trade);
                                } finally {
                                  setActionTradeId(null);
                                }
                              }}
                              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#2D5A27] text-white text-xs font-bold hover:bg-[#23481E] cursor-pointer disabled:opacity-45"
                            >
                              {isBusy ? 'Trading...' : trade.requestKind === 'gift' ? 'Accept Gift' : 'Accept Trade'}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={async () => {
                                setActionTradeId(trade.tradeId);
                                try {
                                  await onDeclineTrade(trade);
                                } finally {
                                  setActionTradeId(null);
                                }
                              }}
                              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#D5C6AA] bg-white text-xs font-bold text-[#5C4B3A] hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer disabled:opacity-45"
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Send a Trade Offer Composer */}
              <div className="rounded-2xl border border-[#DFD2B8] bg-[#FAF5EA] p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#263A1F]">
                  <Send className="w-4 h-4 text-[#D97706]" />
                  <span>Send a Trade or Gift to a Co-Farmer</span>
                </div>

                {coFarmerLinks.length === 0 ? (
                  <p className="text-xs text-[#6B5B4A]">
                    Add a Co-Farmer first on the Co-Farmers tab to start trading crops, animal goods, or coins!
                  </p>
                ) : !state ? (
                  <p className="text-xs text-[#6B5B4A]">
                    Open your farm profile first so you can trade items from your Barn or Coins.
                  </p>
                ) : (
                  <form onSubmit={handleSendOfferSubmit} className="space-y-3">
                    {/* Select Co-Farmer */}
                    <div>
                      <label className="block text-xs font-bold text-[#4A3D2C] mb-1">
                        Trade Partner
                      </label>
                      <select
                        value={tradeTargetKey}
                        onChange={(e) => setTradeTargetKey(e.target.value)}
                        className="w-full sm:w-72 rounded-xl border border-[#D5C6AA] bg-white px-3 py-2 text-xs font-bold text-[#263A1F]"
                      >
                        {coFarmerLinks.map((link) => {
                          const live = coFarmerFarms[link.coFarmerFarmKey];
                          return (
                            <option key={link.coFarmerFarmKey} value={link.coFarmerFarmKey}>
                              {live?.farmerName ?? link.coFarmerName} — {live?.farmName ?? link.coFarmName}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* YOU SEND */}
                      <div className="rounded-xl border border-[#DFD2B8] bg-white p-3 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#263A1F]">You Send</span>
                          <div className="inline-flex rounded-lg border border-[#E5D9C3] p-0.5 bg-[#FAF5EA]">
                            <button
                              type="button"
                              onClick={() => {
                                setOfferKind('item');
                                setOfferQty(1);
                              }}
                              className={`px-2 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                                offerKind === 'item' ? 'bg-[#2D5A27] text-white' : 'text-[#5C4B3A]'
                              }`}
                            >
                              <Package className="w-3 h-3" />
                              <span>Barn Item</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOfferKind('coins');
                                setOfferQty(Math.min(25, Math.max(1, Math.floor(state.coins))));
                              }}
                              className={`px-2 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                                offerKind === 'coins' ? 'bg-[#D97706] text-white' : 'text-[#5C4B3A]'
                              }`}
                            >
                              <Coins className="w-3 h-3" />
                              <span>Coins</span>
                            </button>
                          </div>
                        </div>

                        {offerKind === 'item' ? (
                          <div className="flex items-center gap-2">
                            <select
                              value={offerItemId}
                              onChange={(e) => setOfferItemId(e.target.value as ProductId)}
                              className="flex-1 min-w-0 rounded-lg border border-[#D5C6AA] bg-[#FBF7EE] px-2.5 py-2 text-xs font-semibold text-[#2B241A]"
                            >
                              {ALL_PRODUCT_IDS.map((id) => (
                                <option key={id} value={id}>
                                  {PRODUCTS[id].name} (Have {state.barn[id] || 0})
                                </option>
                              ))}
                            </select>
                            <input
                              type="number"
                              min={1}
                              max={maxOfferQty}
                              value={offerQty}
                              onChange={(e) => setOfferQty(Math.max(1, Number(e.target.value) || 1))}
                              className="w-20 rounded-lg border border-[#D5C6AA] bg-[#FBF7EE] px-2.5 py-2 font-[var(--font-mono)] text-xs font-bold text-[#263A1F]"
                            />
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#6B5B4A]">
                              Wallet: ${Math.floor(state.coins).toLocaleString()}
                            </span>
                            <input
                              type="number"
                              min={1}
                              max={maxOfferQty}
                              value={offerQty}
                              onChange={(e) => setOfferQty(Math.max(1, Number(e.target.value) || 1))}
                              className="w-28 rounded-lg border border-[#D5C6AA] bg-[#FBF7EE] px-2.5 py-2 font-[var(--font-mono)] text-xs font-bold text-[#263A1F]"
                            />
                          </div>
                        )}
                        {!canAffordDraftOffer && (
                          <p className="text-[11px] font-semibold text-[#B91C1C]">
                            {offerKind === 'item'
                              ? `You have ${state.barn[offerItemId] || 0} ${PRODUCTS[offerItemId].name} in your Barn.`
                              : 'Not enough coins in your wallet.'}
                          </p>
                        )}
                      </div>

                      {/* YOU ASK FOR */}
                      <div className="rounded-xl border border-[#DFD2B8] bg-white p-3 space-y-2.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-[#263A1F]">In Return</span>
                          <div className="inline-flex rounded-lg border border-[#E5D9C3] p-0.5 bg-[#FAF5EA]">
                            <button
                              type="button"
                              onClick={() => {
                                setRequestKind('item');
                                setRequestQty(2);
                              }}
                              className={`px-2 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                                requestKind === 'item' ? 'bg-[#2D5A27] text-white' : 'text-[#5C4B3A]'
                              }`}
                            >
                              <Package className="w-3 h-3" />
                              <span>Item</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRequestKind('coins');
                                setRequestQty(25);
                              }}
                              className={`px-2 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                                requestKind === 'coins' ? 'bg-[#D97706] text-white' : 'text-[#5C4B3A]'
                              }`}
                            >
                              <Coins className="w-3 h-3" />
                              <span>Coins</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRequestKind('gift');
                                setRequestQty(0);
                              }}
                              className={`px-2 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                                requestKind === 'gift' ? 'bg-[#7C3AED] text-white' : 'text-[#5C4B3A]'
                              }`}
                            >
                              <Gift className="w-3 h-3" />
                              <span>Gift</span>
                            </button>
                          </div>
                        </div>

                        {requestKind === 'item' && (
                          <div className="flex items-center gap-2">
                            <select
                              value={requestItemId}
                              onChange={(e) => setRequestItemId(e.target.value as ProductId)}
                              className="flex-1 min-w-0 rounded-lg border border-[#D5C6AA] bg-[#FBF7EE] px-2.5 py-2 text-xs font-semibold text-[#2B241A]"
                            >
                              {ALL_PRODUCT_IDS.map((id) => (
                                <option key={id} value={id}>
                                  {PRODUCTS[id].name}
                                </option>
                              ))}
                            </select>
                            <input
                              type="number"
                              min={1}
                              max={500}
                              value={requestQty}
                              onChange={(e) => setRequestQty(Math.max(1, Number(e.target.value) || 1))}
                              className="w-20 rounded-lg border border-[#D5C6AA] bg-[#FBF7EE] px-2.5 py-2 font-[var(--font-mono)] text-xs font-bold text-[#263A1F]"
                            />
                          </div>
                        )}

                        {requestKind === 'coins' && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#6B5B4A]">Ask for $:</span>
                            <input
                              type="number"
                              min={1}
                              max={50000}
                              value={requestQty}
                              onChange={(e) => setRequestQty(Math.max(1, Number(e.target.value) || 1))}
                              className="w-28 rounded-lg border border-[#D5C6AA] bg-[#FBF7EE] px-2.5 py-2 font-[var(--font-mono)] text-xs font-bold text-[#263A1F]"
                            />
                          </div>
                        )}

                        {requestKind === 'gift' && (
                          <p className="text-xs text-[#6B5B4A] py-1">
                            Sending as a friendly gift — nothing asked in return!
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] text-[#6B5B4A]">
                        Your offered item/coins are held safely until accepted — cancel anytime for an instant refund.
                      </p>
                      <button
                        type="submit"
                        disabled={!canAffordDraftOffer || tradeBusy}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-bold hover:bg-[#B45309] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{tradeBusy ? 'Sending...' : requestKind === 'gift' ? 'Send Gift' : 'Send Trade Offer'}</span>
                      </button>
                    </div>

                    {tradeFeedback && (
                      <p className={`text-xs font-semibold ${tradeFeedback.ok ? 'text-[#2D5A27]' : 'text-[#B91C1C]'}`}>
                        {tradeFeedback.message}
                      </p>
                    )}
                  </form>
                )}
              </div>

              {/* Outgoing Pending Offers */}
              {outgoingPendingTrades.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-[var(--font-display)] text-sm font-bold text-[#263A1F]">
                    Your Pending Sent Offers ({outgoingPendingTrades.length})
                  </h3>
                  <div className="space-y-2">
                    {outgoingPendingTrades.map((trade) => {
                      const isBusy = actionTradeId === trade.tradeId;
                      return (
                        <div
                          key={trade.tradeId}
                          className="rounded-xl border border-[#DFD2B8] bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="text-xs space-y-0.5">
                            <div className="font-bold text-[#263A1F]">
                              To {trade.toFarmerName}: Sending{' '}
                              {formatTradeSide(trade.offerKind, trade.offerItemId, trade.offerQty)}
                              {trade.requestKind === 'gift'
                                ? ' (Gift)'
                                : ` ↔ Asking for ${formatTradeSide(trade.requestKind, trade.requestItemId, trade.requestQty)}`}
                            </div>
                            <div className="text-[#75624E]">Waiting for {trade.toFarmerName} to respond...</div>
                          </div>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={async () => {
                              setActionTradeId(trade.tradeId);
                              try {
                                await onCancelTrade(trade);
                              } finally {
                                setActionTradeId(null);
                              }
                            }}
                            className="min-h-[34px] px-3 py-1 rounded-lg border border-[#D5C6AA] text-xs font-bold text-[#5C4B3A] hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer disabled:opacity-45"
                          >
                            {isBusy ? 'Cancelling...' : 'Cancel & Refund'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Recent Trade History */}
              {pastTrades.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-[var(--font-display)] text-sm font-bold text-[#263A1F]">
                    Recent Trade History
                  </h3>
                  <div className="divide-y divide-[#EFE6D4] rounded-xl border border-[#DFD2B8] bg-white overflow-hidden">
                    {pastTrades.map((trade) => {
                      const iSent = Boolean(myFarmKey && trade.fromFarmKey === myFarmKey);
                      const statusLabel: Record<string, string> = {
                        accepted: 'Accepted',
                        completed: 'Completed',
                        declined: 'Declined',
                        refunded: 'Refunded',
                        cancelled: 'Cancelled',
                      };
                      return (
                        <div key={trade.tradeId} className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <span className="font-bold text-[#263A1F]">
                              {iSent ? `To ${trade.toFarmerName}` : `From ${trade.fromFarmerName}`}:
                            </span>{' '}
                            <span className="text-[#5C4B3A]">
                              {formatTradeSide(trade.offerKind, trade.offerItemId, trade.offerQty)}
                              {trade.requestKind === 'gift'
                                ? ' (Gift)'
                                : ` ↔ ${formatTradeSide(trade.requestKind, trade.requestItemId, trade.requestQty)}`}
                            </span>
                          </div>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                              trade.status === 'completed' || trade.status === 'accepted'
                                ? 'bg-[#E6EFE4] text-[#2D5A27]'
                                : 'bg-[#F5EFE2] text-[#75624E]'
                            }`}
                          >
                            {statusLabel[trade.status] || trade.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: VALLEY BOARD */}
          {subTab === 'board' && (
            <div className="divide-y divide-[#E8DEC8] rounded-2xl border border-[#DFD2B8] bg-white overflow-hidden">
              {rankedList.map((entry, idx) => {
                const rank = idx + 1;
                const canVisit = Boolean(
                  entry.isCoFarmer && entry.coFarmerFarmKey && coFarmerFarms[entry.coFarmerFarmKey]
                );
                return (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between gap-3 px-4 py-3 ${
                      entry.isPlayer ? 'bg-[#EEF6EC]' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-[var(--font-mono)] text-sm font-bold shrink-0 tabular-nums ${
                          rank === 1
                            ? 'bg-[#FEF3C7] text-[#B45309]'
                            : rank === 2
                            ? 'bg-[#F1F5F9] text-[#475569]'
                            : rank === 3
                            ? 'bg-[#FFEDD5] text-[#C2410C]'
                            : 'bg-[#F6EFE0] text-[#6B5B4A]'
                        }`}
                      >
                        {rank <= 3 ? <Medal className="w-4 h-4" /> : rank}
                      </div>
                      <FarmerAvatarBadge avatarId={entry.avatarId} className="w-9 h-9 shrink-0" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-sm font-bold text-[#2B241A]">
                          <span className="truncate">{entry.farmerName}</span>
                          {entry.isPlayer && (
                            <span className="text-xs font-bold text-[#2D5A27]">(You)</span>
                          )}
                          {entry.isCoFarmer && (
                            <span className="text-[11px] font-bold text-[#D97706]">· Co-Farmer</span>
                          )}
                        </div>
                        <div className="text-xs text-[#6B5B4A] truncate">
                          {entry.farmName} · {entry.cropsHarvested} harvested · {entry.machinesUnlocked} machines · {entry.dayLabel}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {canVisit && entry.coFarmerFarmKey && (
                        <button
                          type="button"
                          onClick={() => onVisitCoFarmerFarm(entry.coFarmerFarmKey!)}
                          className="min-h-[34px] px-2.5 py-1 rounded-lg border border-[#BFD6BA] bg-[#EEF6EC] text-[#2D5A27] text-xs font-bold hover:bg-[#DFECDB] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">View</span>
                        </button>
                      )}
                      <div className="text-right">
                        <div className="font-[var(--font-mono)] text-base font-bold text-[#263A1F] tabular-nums">
                          {entry.score.toLocaleString()}
                        </div>
                        <div className="text-[11px] font-medium text-[#75624E]">Farm Score</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (asScreen) {
    return body;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-3 sm:p-6">
      {body}
    </div>
  );
};
