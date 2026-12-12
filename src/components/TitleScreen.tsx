import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  BarChart3,
  Cloud,
  LogIn,
  LogOut,
  Pencil,
  Play,
  RefreshCw,
  Trash2,
  Trophy,
  Upload,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getCurrentRealWorldSeason } from '../game/engine';
import { CustomFarmerAvatar, FarmerProfile, SavedProfileSummary } from '../game/types';
import { BrandFooterBar } from './BrandFooter';
import {
  CustomFarmerBuilder,
  CustomFarmerPortrait,
  DEFAULT_CUSTOM_FARMER,
  sanitizeCustomFarmer,
} from './CustomFarmerAvatar';
import { AuthNoticeBanner, AuthNoticeInfo } from './AuthNoticeBanner';
import { FARMER_AVATAR_OPTIONS, FarmerAvatarBadge, MeadowbrookLogo } from './FarmIcons';
import { PWAInstallButton, ShareAppButton } from './PWAInstallButton';

interface TitleScreenProps {
  profiles: SavedProfileSummary[];
  musicEnabled: boolean;
  authUser: User | null;
  authBusy: boolean;
  authNotice?: AuthNoticeInfo | null;
  cloudSyncBusy?: boolean;
  cloudSyncSummary?: string | null;
  isOwnerAdmin: boolean;
  showCreateProfile: boolean;
  onChangeShowCreateProfile: (open: boolean) => void;
  onToggleMusic: () => void;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (profile: FarmerProfile, withTutorial: boolean) => void;
  onUpdateProfile?: (
    profileId: string,
    updates: {
      farmerName: string;
      farmName: string;
      avatarId: FarmerProfile['avatarId'];
      customFarmer: CustomFarmerAvatar;
    }
  ) => void;
  onDeleteProfile: (profileId: string) => void;
  onSignInGoogle: () => void;
  onSignInGoogleRedirect?: () => void;
  onDismissAuthNotice?: () => void;
  onSignOutGoogle: () => void;
  onSyncCloudNow?: () => void;
  onImportBackupCode?: (code: string) => { ok: boolean; message: string };
  onOpenVisitors: () => void;
  onOpenLeaderboard: () => void;
  onOpenContact: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  profiles,
  musicEnabled,
  authUser,
  authBusy,
  authNotice,
  cloudSyncBusy = false,
  cloudSyncSummary,
  isOwnerAdmin,
  showCreateProfile,
  onChangeShowCreateProfile,
  onToggleMusic,
  onSelectProfile,
  onCreateProfile,
  onUpdateProfile,
  onDeleteProfile,
  onSignInGoogle,
  onSignInGoogleRedirect,
  onDismissAuthNotice,
  onSignOutGoogle,
  onSyncCloudNow,
  onImportBackupCode,
  onOpenVisitors,
  onOpenLeaderboard,
  onOpenContact,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [profileModalTab, setProfileModalTab] = useState<'profile' | 'farmer'>('profile');
  const [farmerName, setFarmerName] = useState('');
  const [farmName, setFarmName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [avatarId, setAvatarId] = useState<FarmerProfile['avatarId']>('sunflower');
  const [customFarmer, setCustomFarmer] = useState<CustomFarmerAvatar>({ ...DEFAULT_CUSTOM_FARMER });
  const [wantTutorial, setWantTutorial] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showImportBox, setShowImportBox] = useState(false);
  const [importCodeText, setImportCodeText] = useState('');
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const latestProfile = profiles[0] ?? null;

  const openCreateProfileModal = () => {
    setEditingProfileId(null);
    setProfileModalTab('profile');
    setFarmerName('');
    setFarmName('');
    setFormError(null);
    setAvatarId('sunflower');
    setCustomFarmer({ ...DEFAULT_CUSTOM_FARMER });
    setWantTutorial(true);
    onChangeShowCreateProfile(true);
  };

  const openEditProfileModal = (prof: SavedProfileSummary) => {
    setEditingProfileId(prof.id);
    setProfileModalTab('profile');
    setFarmerName(prof.farmerName);
    setFarmName(prof.farmName);
    setFormError(null);
    setAvatarId(prof.avatarId);
    setCustomFarmer(sanitizeCustomFarmer(prof.customFarmer));
    onChangeShowCreateProfile(true);
  };

  const closeProfileModal = () => {
    setEditingProfileId(null);
    setFormError(null);
    onChangeShowCreateProfile(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showCreateProfile) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (latestProfile) {
          onSelectProfile(latestProfile.id);
        } else {
          openCreateProfileModal();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [latestProfile, onSelectProfile, showCreateProfile]);

  const handleSubmitProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFarmer = farmerName.trim();
    if (!cleanFarmer) {
      setProfileModalTab('profile');
      setFormError('Please enter your farmer name.');
      return;
    }
    const cleanFarm = farmName.trim() || `${cleanFarmer}'s Farm`;
    setFormError(null);

    if (editingProfileId && onUpdateProfile) {
      onUpdateProfile(editingProfileId, {
        farmerName: cleanFarmer,
        farmName: cleanFarm,
        avatarId,
        customFarmer,
      });
      closeProfileModal();
      return;
    }

    onCreateProfile(
      {
        id: `player-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        farmerName: cleanFarmer,
        farmName: cleanFarm,
        avatarId,
        customFarmer,
        isGuest: false,
      },
      wantTutorial
    );
    closeProfileModal();
  };

  return (
    <div className="relative flex flex-col w-full h-full overflow-hidden bg-gradient-to-b from-[#9FD0E6] via-[#F2E9CF] to-[#6B9E4B]">
      {/* Illustrated storybook backdrop with fallback protection */}
      {!imgFailed && (
        <img
          src="/src/assets/images/title_farm_backdrop_1795213033518.jpg"
          alt="Sunlit Ev's Meadowfarm valley with red barn, vegetable garden, cows, and chickens"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
        />
      )}

      {/* Gentle contrast scrim so text & profile cards stay crisp while preserving artwork */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(105deg, rgba(251, 247, 238, 0.9) 0%, rgba(251, 247, 238, 0.68) 52%, rgba(251, 247, 238, 0.22) 100%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(31, 46, 24, 0.78) 0%, rgba(31, 46, 24, 0) 100%)',
        }}
      />

      {/* In-Flow Top Bar (Current Season, Install, Share, Music) */}
      <header className="relative z-20 shrink-0 border-b border-[#DFD2B8]/80 bg-[#FBF7EE]/88 backdrop-blur-xs px-3 py-2 sm:px-5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-[#263A1F] inline-flex items-center gap-1.5">
            <span className="font-[var(--font-display)] text-sm text-[#2D5A27]">
              {getCurrentRealWorldSeason()} Season
            </span>
            <span className="hidden sm:inline text-[11px] font-semibold text-[#6B5B4A]">
              · Auto-synced to today&apos;s calendar
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isOwnerAdmin && (
              <button
                type="button"
                onClick={onOpenVisitors}
                title="View Visitor Insights"
                className="inline-flex items-center gap-1.5 min-h-[36px] rounded-xl border border-[#2D5A27]/30 bg-[#E7F3E4] px-2.5 sm:px-3 py-1 text-xs font-bold text-[#263A1F] shadow-xs hover:bg-[#D5EAD0] transition-colors cursor-pointer whitespace-nowrap"
              >
                <BarChart3 className="w-4 h-4 text-[#2D5A27]" />
                <span>Visitors</span>
              </button>
            )}
            <PWAInstallButton compact />
            <ShareAppButton compact />
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={musicEnabled ? 'Mute background music' : 'Play background music'}
              className="inline-flex items-center gap-1.5 min-h-[36px] rounded-xl border border-[#D5C6AA] bg-white px-2.5 sm:px-3 py-1 text-xs font-semibold text-[#2B241A] shadow-xs hover:bg-[#F3EBD8] transition-colors cursor-pointer"
            >
              {musicEnabled ? (
                <Volume2 className="w-4 h-4 text-[#2D5A27]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#8C6E52]" />
              )}
              <span className="hidden sm:inline">{musicEnabled ? 'Music On' : 'Music Off'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Main Content (Always fits cleanly above footer, never clips bottom profiles) */}
      <div className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll">
        <div className="w-full max-w-6xl mx-auto px-4 pt-1 pb-6 sm:px-8 md:px-10 md:py-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-7 items-start">
            {/* Left Column: Logo, Tagline & Primary CTA */}
            <div className="md:col-span-6 space-y-3.5 sm:space-y-4">
              <div>
                <MeadowbrookLogo className="w-full max-w-[260px] sm:max-w-[330px] md:max-w-[370px] drop-shadow-sm" />
                <p className="mt-1.5 text-xs sm:text-sm md:text-base font-medium leading-relaxed text-[#3B3022] max-w-md text-balance">
                  Plant seasonal crops, care for barnyard animals, unlock farm machinery, and learn supply &amp; demand at the market — ready to play offline anywhere.
                </p>
              </div>

              {/* Primary Action: Continue Latest Profile OR Create a Profile to Play */}
              <div className="max-w-md space-y-2">
                {latestProfile ? (
                  <>
                    <div className="flex items-stretch gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectProfile(latestProfile.id)}
                        className="flex-1 min-w-0 inline-flex items-center justify-center gap-2.5 min-h-[52px] rounded-xl bg-[#2D5A27] px-3.5 py-2 text-sm sm:text-base font-bold text-white shadow-md hover:bg-[#23481E] active:scale-[0.98] transition-all cursor-pointer"
                      >
                        <div className="w-9 h-11 rounded-lg bg-[#EBF6E7] border border-white/60 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                          <CustomFarmerPortrait
                            farmer={latestProfile.customFarmer}
                            className="w-9 h-11"
                            showBackdrop={false}
                          />
                        </div>
                        <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current shrink-0" />
                        <span className="truncate">Continue as {latestProfile.farmerName}</span>
                      </button>

                      <button
                        type="button"
                        onClick={openCreateProfileModal}
                        className="min-h-[48px] px-3.5 rounded-xl bg-[#D97706] text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[#B45309] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <UserPlus className="w-4 h-4 shrink-0" />
                        <span>New Profile</span>
                      </button>
                    </div>
                    <p className="text-xs font-semibold text-[#4A3D2C] pl-1">
                      {latestProfile.farmName} · {latestProfile.season} Day {latestProfile.day}, Yr{' '}
                      {latestProfile.year} · Lv {latestProfile.level} · ${latestProfile.coins}
                    </p>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={openCreateProfileModal}
                      className="w-full inline-flex items-center justify-center gap-2.5 min-h-[50px] rounded-xl bg-[#2D5A27] px-5 py-3 text-sm sm:text-base font-bold text-white shadow-md hover:bg-[#23481E] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                    >
                      <UserPlus className="w-5 h-5 shrink-0" />
                      <span>Create Farmer Profile to Play</span>
                    </button>
                    <p className="text-xs font-semibold text-[#4A3D2C] pl-1">
                      Make your own farmer profile to start with $350 starter coins — every player&apos;s farm saves separately offline.
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Right Column (or directly below on phone): Separate Saved Farmer Profiles Panel */}
            <div className="md:col-span-6 w-full max-w-lg md:max-w-none rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE]/96 p-3.5 sm:p-4 shadow-md flex flex-col">
              <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E8DEC8]">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#2D5A27]" />
                  <h2 className="font-[var(--font-display)] text-sm sm:text-base font-bold text-[#263A1F]">
                    Farmer Profiles
                    {profiles.length > 0 && (
                      <span className="ml-1.5 text-xs font-[var(--font-mono)] font-semibold text-[#6B5B4A] tabular-nums">
                        ({profiles.length})
                      </span>
                    )}
                  </h2>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={openCreateProfileModal}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#D97706] text-white text-xs font-bold hover:bg-[#B45309] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>New Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenLeaderboard}
                    title="Co-Farmers & Valley Board"
                    className="min-h-[36px] px-2.5 py-1.5 rounded-xl border border-[#C9B798] bg-white text-xs font-bold text-[#2B241A] hover:bg-[#F3EBD8] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Trophy className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>Co-Farmers</span>
                  </button>
                </div>
              </div>

              {/* Cloud Save Account Row */}
              <div className="mt-2.5 space-y-2 rounded-xl border border-[#E5D9C3] bg-[#F5EFE2] px-3 py-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Cloud className={`w-4 h-4 shrink-0 ${authUser ? 'text-[#2D5A27]' : 'text-[#8C6E52]'}`} />
                    <div className="min-w-0">
                      {authUser ? (
                        <div className="text-xs font-bold text-[#263A1F] truncate">
                          Cloud Save On · {authUser.displayName || authUser.email}
                        </div>
                      ) : (
                        <div className="text-xs font-semibold text-[#4A3D2C]">
                          Sign in with Google to keep your farm saved across devices
                        </div>
                      )}
                      {authUser && cloudSyncSummary && (
                        <div className="text-[11px] font-medium text-[#5C4B3A] leading-snug">
                          {cloudSyncSummary}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {authUser && onSyncCloudNow && (
                      <button
                        type="button"
                        disabled={cloudSyncBusy || authBusy}
                        onClick={onSyncCloudNow}
                        title="Check Google Cloud for saved farms now"
                        className="min-h-[32px] px-2.5 py-1 rounded-lg border border-[#2D5A27]/35 bg-[#ECF8E9] text-[11px] font-bold text-[#1E4E24] hover:bg-[#DCEFD7] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${cloudSyncBusy ? 'animate-spin' : ''}`} />
                        <span>{cloudSyncBusy ? 'Syncing...' : 'Sync Now'}</span>
                      </button>
                    )}
                    {authUser ? (
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={onSignOutGoogle}
                        className="min-h-[32px] px-2.5 py-1 rounded-lg border border-[#D5C6AA] bg-white text-[11px] font-bold text-[#5C4B3A] hover:bg-[#EFE6D4] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap disabled:opacity-50"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={onSignInGoogle}
                        className="min-h-[32px] px-3 py-1 rounded-lg bg-[#2D5A27] text-white text-[11px] font-bold hover:bg-[#23481E] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>{authBusy ? 'Signing In...' : 'Sign In with Google'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {onImportBackupCode && (
                  <div className="pt-1 border-t border-[#E5D9C3]/80">
                    {!showImportBox ? (
                      <button
                        type="button"
                        onClick={() => {
                          setImportFeedback(null);
                          setShowImportBox(true);
                        }}
                        className="text-[11px] font-bold text-[#7C5A34] hover:text-[#263A1F] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Have a Farm Backup Code? Restore / Transfer Farm</span>
                      </button>
                    ) : (
                      <div className="space-y-1.5 pt-1">
                        <textarea
                          rows={2}
                          value={importCodeText}
                          onChange={(e) => {
                            setImportCodeText(e.target.value);
                            if (importFeedback) setImportFeedback(null);
                          }}
                          placeholder="Paste EVFARM1:... backup code here"
                          className="w-full rounded-lg border border-[#D5C6AA] bg-white px-2.5 py-1.5 text-[11px] font-[var(--font-mono)] text-[#2B241A] select-text resize-none"
                        />
                        {importFeedback && (
                          <div
                            className={`text-[11px] font-bold ${
                              importFeedback.ok ? 'text-[#15803D]' : 'text-[#B91C1C]'
                            }`}
                          >
                            {importFeedback.message}
                          </div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              const res = onImportBackupCode(importCodeText);
                              setImportFeedback(res);
                              if (res.ok) {
                                setImportCodeText('');
                              }
                            }}
                            className="min-h-[30px] px-2.5 py-1 rounded-lg bg-[#2D5A27] text-white text-[11px] font-bold hover:bg-[#23481E] cursor-pointer"
                          >
                            Restore Farm
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowImportBox(false);
                              setImportFeedback(null);
                            }}
                            className="min-h-[30px] px-2.5 py-1 rounded-lg border border-[#D5C6AA] bg-white text-[11px] font-bold text-[#5C4B3A] hover:bg-[#EFE6D4] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {!authUser && authNotice && onDismissAuthNotice && (
                <AuthNoticeBanner
                  notice={authNotice}
                  authBusy={authBusy}
                  onTryRedirect={onSignInGoogleRedirect}
                  onDismiss={onDismissAuthNotice}
                />
              )}

              {profiles.length === 0 ? (
                <p className="pt-3 text-xs text-[#5C4B3A] leading-relaxed">
                  No farmer profiles on this device yet. Create your own farmer profile to start farming — sign in with Google anytime to back up your farm to the cloud.
                </p>
              ) : (
                <div className="mt-2.5 space-y-2 md:max-h-[54dvh] md:overflow-y-auto overscroll-contain touch-pan-y farm-scroll pr-1">
                  {profiles.map((prof) => {
                    const isConfirming = confirmDeleteId === prof.id;
                    return (
                      <div
                        key={prof.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#E5D9C3] bg-white px-3 py-2"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectProfile(prof.id)}
                          className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer group"
                        >
                          <div className="w-11 h-14 rounded-xl bg-[#EBF6E7] border-2 border-[#C5DCBE] flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                            <CustomFarmerPortrait
                              farmer={prof.customFarmer}
                              className="w-11 h-14"
                              showBackdrop={false}
                            />
                          </div>
                          <FarmerAvatarBadge avatarId={prof.avatarId} className="w-8 h-8 shrink-0 hidden sm:block" />
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#263A1F] truncate group-hover:text-[#2D5A27]">
                              {prof.farmName}
                            </div>
                            <div className="text-[11px] font-semibold text-[#6B5B4A] truncate font-[var(--font-mono)] tabular-nums">
                              {prof.farmerName} · {prof.season} D{prof.day} · Lv {prof.level} · ${prof.coins}
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {isConfirming ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteProfile(prof.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#DC2626] text-white text-[11px] font-bold hover:bg-[#B91C1C] cursor-pointer"
                              >
                                Remove
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-[34px] px-2 py-1 rounded-lg border border-[#D5C6AA] text-[11px] font-bold text-[#5C4B3A] cursor-pointer"
                              >
                                Keep
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => onSelectProfile(prof.id)}
                                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#E7F3E4] text-[#263A1F] text-xs font-bold hover:bg-[#D5EAD0] cursor-pointer"
                              >
                                Play
                              </button>
                              {onUpdateProfile && (
                                <button
                                  type="button"
                                  onClick={() => openEditProfileModal(prof)}
                                  aria-label={`Edit ${prof.farmerName}'s profile`}
                                  title="Edit profile & icon"
                                  className="min-h-[36px] min-w-[36px] p-2 rounded-lg text-[#5C4B3A] hover:bg-[#EFE6D4] hover:text-[#263A1F] flex items-center justify-center cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(prof.id)}
                                aria-label={`Delete ${prof.farmerName}'s profile`}
                                className="min-h-[36px] min-w-[36px] p-2 rounded-lg text-[#8C6E52] hover:bg-[#FEE2E2] hover:text-[#B91C1C] flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {profiles.length > 4 && (
                <p className="mt-2 pt-1.5 border-t border-[#EFE6D4] text-[11px] font-semibold text-[#75624E] text-center">
                  Scroll inside the list to view all {profiles.length} saved profiles
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* In-Flow Pinned Bottom Bar — Never overlaps or covers profiles */}
      <div className="relative z-10 shrink-0 px-3 sm:px-6 pb-2.5 pt-1.5 space-y-1.5">
        <div className="max-w-6xl mx-auto text-center sm:text-left text-[11px] sm:text-xs font-medium text-[#FBF7EE] drop-shadow-sm hidden sm:block">
          Tap or Click Plots to Farm · Keys 1–5 Switch Tools · New Farm Day Every 4 Hours · Esc Pause · Separate Offline Profiles
        </div>
        <div className="max-w-6xl mx-auto">
          <BrandFooterBar variant="title" onOpenContact={onOpenContact} />
        </div>
      </div>

      {/* Centered, touch-scrollable Create / Edit Farmer Profile modal */}
      {showCreateProfile && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#2B241A]/55 p-3 sm:p-6 overflow-y-auto overscroll-contain touch-pan-y">
          <form
            onSubmit={handleSubmitProfile}
            className={`w-full ${
              profileModalTab === 'farmer' ? 'max-w-3xl' : 'max-w-xl'
            } max-h-[92dvh] overflow-y-auto overscroll-contain touch-pan-y farm-scroll rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] p-5 shadow-2xl space-y-4 my-auto transition-[max-width]`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {profileModalTab === 'farmer' ? (
                  <div className="w-10 h-12 rounded-xl bg-[#EBF6E7] border border-[#C5DCBE] flex items-center justify-center shrink-0 overflow-hidden">
                    <CustomFarmerPortrait farmer={customFarmer} className="w-10 h-12" showBackdrop={false} />
                  </div>
                ) : (
                  <FarmerAvatarBadge avatarId={avatarId} className="w-10 h-10 shrink-0" />
                )}
                <h2 className="font-[var(--font-display)] text-xl font-bold text-[#2D5A27] truncate">
                  {editingProfileId ? 'Edit Farmer Profile' : 'Create Farmer Profile'}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeProfileModal}
                className="min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-bold text-[#6B5B4A] hover:bg-[#EFE6D4] hover:text-[#2B241A] cursor-pointer shrink-0"
              >
                Back
              </button>
            </div>

            {/* Two-Tab Switcher: Profile & Icon vs Custom Farmer Builder */}
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#EFE6D4] p-1">
              <button
                type="button"
                onClick={() => setProfileModalTab('profile')}
                className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  profileModalTab === 'profile'
                    ? 'bg-white text-[#263A1F] shadow-xs'
                    : 'text-[#6B5B4A] hover:text-[#263A1F]'
                }`}
              >
                1. Profile &amp; Icon
              </button>
              <button
                type="button"
                onClick={() => setProfileModalTab('farmer')}
                className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  profileModalTab === 'farmer'
                    ? 'bg-white text-[#263A1F] shadow-xs'
                    : 'text-[#6B5B4A] hover:text-[#263A1F]'
                }`}
              >
                2. Custom Farmer
              </button>
            </div>

            {profileModalTab === 'profile' ? (
              <>
                <p className="text-xs text-[#5C4B3A] leading-relaxed">
                  {editingProfileId ? (
                    'Update your farmer name, farm name, profile icon, or customize your farmer outfit anytime — all your progress stays safe.'
                  ) : (
                    <>
                      Every player gets their own saved farm with <strong>$350 starter coins</strong>. Other profiles stay completely separate.
                    </>
                  )}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs font-semibold text-[#5C4B3A]">
                      Farmer Name <span className="text-[#B45309]">*</span>
                    </span>
                    <input
                      type="text"
                      required
                      autoFocus
                      maxLength={18}
                      value={farmerName}
                      onChange={(e) => {
                        setFarmerName(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="Your farmer name"
                      className="mt-1 w-full rounded-xl border border-[#D5C6AA] bg-white px-3 py-2.5 text-sm font-semibold text-[#2B241A] select-text"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-[#5C4B3A]">Farm Name</span>
                    <input
                      type="text"
                      maxLength={22}
                      value={farmName}
                      onChange={(e) => setFarmName(e.target.value)}
                      placeholder={farmerName.trim() ? `${farmerName.trim()}'s Farm` : 'Sunny Patch Farm'}
                      className="mt-1 w-full rounded-xl border border-[#D5C6AA] bg-white px-3 py-2.5 text-sm font-semibold text-[#2B241A] select-text"
                    />
                  </label>
                </div>

                {formError && (
                  <p className="text-xs font-bold text-[#B91C1C]" role="alert">
                    {formError}
                  </p>
                )}

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#5C4B3A]">Choose Your Profile Icon</span>
                    <span className="text-[11px] font-bold text-[#2D5A27]">
                      {FARMER_AVATAR_OPTIONS.find((a) => a.id === avatarId)?.label}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {FARMER_AVATAR_OPTIONS.map((av) => {
                      const selected = avatarId === av.id;
                      return (
                        <button
                          key={av.id}
                          type="button"
                          onClick={() => setAvatarId(av.id)}
                          title={av.label}
                          className={`min-h-[64px] px-1.5 py-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                            selected
                              ? 'border-[#2D5A27] bg-[#E8F3E5] ring-2 ring-[#2D5A27]/35 shadow-xs'
                              : 'border-[#E2D6BE] bg-white hover:bg-[#F5EFE2]'
                          }`}
                        >
                          <FarmerAvatarBadge avatarId={av.id} className="w-8 h-8 shrink-0" />
                          <span
                            className={`text-[10px] leading-tight text-center truncate w-full ${
                              selected ? 'font-bold text-[#263A1F]' : 'font-semibold text-[#6B5B4A]'
                            }`}
                          >
                            {av.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick jump card to Custom Farmer Builder */}
                <button
                  type="button"
                  onClick={() => setProfileModalTab('farmer')}
                  className="w-full rounded-xl border border-[#C5DCBE] bg-[#EEF8EB] px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-[#E1F3DC] transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-12 rounded-lg bg-white border border-[#C5DCBE] flex items-center justify-center shrink-0 overflow-hidden">
                      <CustomFarmerPortrait farmer={customFarmer} className="w-10 h-12" showBackdrop={false} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#263A1F]">Customize Your Farmer Avatar</div>
                      <div className="text-[11px] font-medium text-[#4A3D2C] truncate">
                        Pick hair, face, body, overalls, hats &amp; boots
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#2D5A27] shrink-0 whitespace-nowrap">
                    Dress Up →
                  </span>
                </button>

                {!editingProfileId && (
                  <label className="flex items-center gap-2.5 cursor-pointer pt-0.5">
                    <input
                      type="checkbox"
                      checked={wantTutorial}
                      onChange={(e) => setWantTutorial(e.target.checked)}
                      className="w-5 h-5 accent-[#2D5A27] rounded shrink-0"
                    />
                    <span className="text-sm font-semibold text-[#3A3022]">
                      Include Farmer Clara&apos;s step-by-step tutorial
                    </span>
                  </label>
                )}
              </>
            ) : (
              <CustomFarmerBuilder value={customFarmer} onChange={setCustomFarmer} />
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#2D5A27] px-5 py-3 text-base font-bold text-white shadow-sm hover:bg-[#23481E] active:scale-[0.98] transition-all cursor-pointer"
            >
              {editingProfileId ? 'Save Profile Changes' : 'Create Profile & Play'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
