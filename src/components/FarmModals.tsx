import React, { useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Check,
  Clock,
  Cloud,
  CloudRain,
  Copy,
  HeartPulse,
  Home,
  LogIn,
  LogOut,
  MessageSquare,
  Pencil,
  Play,
  RefreshCw,
  RotateCcw,
  Snowflake,
  Sprout,
  Sun,
  Upload,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { CROP_LIST, SEASON_INFO, SEASONS_ORDER, TOOL_LESSONS } from '../game/data';
import {
  CropId,
  CropSpec,
  CustomFarmerAvatar,
  DailyReport,
  FarmerProfile,
  FarmState,
  Season,
  ToolId,
  Weather,
} from '../game/types';
import { AuthNoticeBanner, AuthNoticeInfo } from './AuthNoticeBanner';
import { CustomFarmerBuilder, CustomFarmerPortrait, sanitizeCustomFarmer } from './CustomFarmerAvatar';
import { FarmBalancePanel } from './FarmBalancePanel';
import { FARMER_AVATAR_OPTIONS, FarmerAvatarBadge, ProductIcon } from './FarmIcons';

export const WeatherIcon: React.FC<{ weather: Weather; className?: string }> = ({
  weather,
  className = 'w-4 h-4',
}) => {
  switch (weather) {
    case 'Rainy':
      return <CloudRain className={`${className} text-[#0284C7]`} />;
    case 'Crisp Frost':
      return <Snowflake className={`${className} text-[#0284C7]`} />;
    case 'Warm Breeze':
      return <Wind className={`${className} text-[#D97706]`} />;
    default:
      return <Sun className={`${className} text-[#D97706]`} />;
  }
};

interface DayReportModalProps {
  report: DailyReport;
  tomorrowWeather: Weather;
  onOpenCareHut?: () => void;
  onClose: () => void;
}

export const DayReportModal: React.FC<DayReportModalProps> = ({
  report,
  tomorrowWeather,
  onOpenCareHut,
  onClose,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-4">
    <div className="w-full max-w-md rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] p-6 shadow-2xl text-[#2B241A]">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[#8C5A2B]">
          Morning Farm Report · Year {report.year}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A3D2C]">
          <WeatherIcon weather={report.weather} />
          {report.weather}
        </span>
      </div>

      <h2 className="mt-1 font-[var(--font-display)] text-2xl font-bold text-[#263A1F]">
        {report.season} · Day {report.day}
      </h2>

      {report.seasonChanged && (
        <div className="mt-3 rounded-xl border border-[#D97706]/35 bg-[#FEF3C7] p-3 text-xs font-semibold text-[#78350F]">
          A new season has arrived! {SEASON_INFO[report.season].description}
        </div>
      )}

      {(report.patienceBonusCoins ?? 0) > 0 && (
        <div className="mt-3 rounded-xl border border-[#D97706]/45 bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] px-3.5 py-2.5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Award className="w-5 h-5 text-[#B45309] shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#78350F]">
                Patient Farmer Sunrise Bonus!
              </div>
              <div className="text-[11px] font-semibold text-[#92400E] font-[var(--font-mono)] tabular-nums">
                +${report.patienceBonusCoins} Coins · +15 XP · Streak: {report.patienceStreak ?? 1}{' '}
                {(report.patienceStreak ?? 1) === 1 ? 'Morning' : 'Mornings'}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 space-y-2.5 text-sm text-[#3A3022]">
        {report.autoWateredBy === 'rain' && (
          <div className="flex items-center gap-2 font-semibold text-[#0369A1]">
            <CloudRain className="w-4 h-4 shrink-0" />
            <span>Rain showers watered all your planted crops automatically!</span>
          </div>
        )}
        {report.autoWateredBy === 'sprinklers' && (
          <div className="flex items-center gap-2 font-semibold text-[#0369A1]">
            <CloudRain className="w-4 h-4 shrink-0" />
            <span>Drip Irrigation Sprinklers watered every planted plot at sunrise!</span>
          </div>
        )}
        {report.cropsMatured > 0 && (
          <div className="flex items-center gap-2 font-semibold text-[#2D5A27]">
            <Sprout className="w-4 h-4 shrink-0" />
            <span>
              {report.cropsMatured} {report.cropsMatured === 1 ? 'plot is' : 'plots are'} ripe and ready to harvest!
            </span>
          </div>
        )}
        {(report.cropsThirsty ?? 0) > 0 && (
          <div className="rounded-xl border border-[#F59E0B]/45 bg-[#FEF3C7] px-3 py-2 text-xs font-semibold text-[#92400E]">
            {report.cropsThirsty} {report.cropsThirsty === 1 ? 'crop' : 'crops'} missed water yesterday and paused growing! Water them today before they wilt!
          </div>
        )}
        {report.cropsWithered > 0 && (
          <div className="rounded-xl border border-[#DC2626]/35 bg-[#FEE2E2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
            {report.cropsWithered} {report.cropsWithered === 1 ? 'crop' : 'crops'} wilted from missing water or winter frost. Use the Till Hoe to clear the soil and remember to water crops every day!
          </div>
        )}
        {(report.cropsNibbledByCrows ?? 0) > 0 && (
          <div className="rounded-xl border border-[#D97706]/45 bg-[#FEF3C7] px-3 py-2 text-xs font-semibold text-[#92400E]">
            Crows nibbled {report.cropsNibbledByCrows}{' '}
            {report.cropsNibbledByCrows === 1 ? 'unprotected crop' : 'unprotected crops'} overnight! You need{' '}
            {report.scarecrowsNeeded ?? 1} Field{' '}
            {(report.scarecrowsNeeded ?? 1) === 1 ? 'Scarecrow' : 'Scarecrows'} (1 per 4 planted plots) to guard your fields.
          </div>
        )}
        {(report.animalsSickCount ?? 0) > 0 && (
          <div className="rounded-xl border border-[#EF4444]/45 bg-[#FEF2F2] px-3 py-2.5 text-xs font-semibold text-[#991B1B] space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold">
              <HeartPulse className="w-4 h-4 shrink-0 text-[#DC2626]" />
              <span>
                {report.animalsSickCount}{' '}
                {report.animalsSickCount === 1 ? 'animal went' : 'animals went'} to the Cozy Care Hut!
              </span>
            </div>
            <p className="font-medium text-[#7F1D1D]">
              {(report.sickAnimalNames ?? []).slice(0, 3).join(', ')} missed food or water and need warm broth, herbal water, and gentle care in the Care Hut!
            </p>
            {onOpenCareHut && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCareHut();
                }}
                className="min-h-[34px] px-3 py-1 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <HeartPulse className="w-3.5 h-3.5" />
                <span>Visit Care Hut Now</span>
              </button>
            )}
          </div>
        )}
        {report.produceReady.length > 0 && (
          <div className="font-semibold text-[#92400E]">
            Barn Ready to Collect: {report.produceReady.join(' · ')}
          </div>
        )}
      </div>

      <div className="mt-4 rounded-xl bg-[#F4ECDC] px-3.5 py-2.5 text-xs text-[#4A3D2C] space-y-1">
        <div className="font-semibold">Today&apos;s Tip: {report.tip}</div>
        <div className="text-[#6B5B4A]">
          Tomorrow&apos;s Forecast: {tomorrowWeather} · New farm morning every 4 hours
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-5 w-full min-h-[46px] rounded-xl bg-[#2D5A27] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#23481E] transition-colors cursor-pointer"
      >
        Start Morning Chores
      </button>
    </div>
  </div>
);

interface AlmanacModalProps {
  state: FarmState;
  onClose: () => void;
}

export const AlmanacModal: React.FC<AlmanacModalProps> = ({ state, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-3 sm:p-6">
    <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] shadow-2xl text-[#2B241A] overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E5D9C3] bg-[#F4ECDC]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#2D5A27] text-white flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-[var(--font-display)] text-xl font-bold text-[#263A1F]">
              Farmer&apos;s Seasonal Almanac
            </h2>
            <p className="text-xs font-medium text-[#6B5B4A]">
              Your farm automatically matches today&apos;s real-world season ({state.season}) — learn which crops thrive each season!
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Almanac"
          className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto farm-scroll p-5 space-y-5">
        {/* Live Farm Balance & Self-Sufficiency Ratios */}
        <FarmBalancePanel state={state} />

        {/* Soil Rotation Real Science Box */}
        <div className="rounded-2xl border border-[#BBD9B4] bg-[#F1F8EF] p-4">
          <h3 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
            Real Farming Secret: Crop Rotation &amp; Soil Health
          </h3>
          <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[#3A4D36]">
            Different plant families take and give different nutrients! Heavy growers like <strong>Sweet Corn</strong> and <strong>Pumpkins</strong> drink lots of soil nitrogen, while legumes like <strong>Sweet Peas</strong> and <strong>Alfalfa Hay</strong> put natural nitrogen back into the earth. Switching crop families on a plot boosts soil health and grows bigger harvests!
          </p>
        </div>

        {/* Seasons Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SEASONS_ORDER.map((season) => {
            const info = SEASON_INFO[season];
            const cropsInSeason = CROP_LIST.filter((c) => c.seasons.includes(season));
            const isNow = state.season === season;
            return (
              <div
                key={season}
                className={`rounded-2xl border p-4 bg-white ${
                  isNow ? 'border-[#2D5A27] ring-1 ring-[#2D5A27]/30' : 'border-[#DFD2B8]'
                }`}
              >
                <div className="flex items-baseline justify-between">
                  <h4 className="font-[var(--font-display)] text-base font-bold text-[#263A1F]">
                    {season} {isNow ? '· Current Season' : ''}
                  </h4>
                  <span className="font-[var(--font-mono)] text-xs font-semibold text-[#6B5B4A]">
                    {info.tempF}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#574938] leading-relaxed">{info.description}</p>
                <div className="mt-3 space-y-2">
                  {cropsInSeason.map((c) => (
                    <div key={c.id} className="flex items-start gap-2.5 text-xs">
                      <ProductIcon id={c.id} className="w-5 h-5 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-[#2B241A]">{c.name}</span>
                        <span className="text-[#6B5B4A]">
                          {' '}
                          · {c.growthDays}d grow · Seed ${c.seedCost} ·{' '}
                          {c.nitrogenDelta > 0 ? 'Restores Soil (+N)' : c.soilFamily}
                        </span>
                        <p className="text-[11px] text-[#6B5B4A] mt-0.5">{c.farmFact}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  </div>
);

interface PauseModalProps {
  activeProfile?: FarmerProfile;
  activeProfileLabel?: string;
  initialEditTab?: 'profile' | 'farmer';
  nextDayCountdown?: string;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  tutorialActive: boolean;
  cloudAccountLabel?: string | null;
  authBusy?: boolean;
  authNotice?: AuthNoticeInfo | null;
  cloudSyncBusy?: boolean;
  cloudSyncSummary?: string | null;
  isOwnerAdmin?: boolean;
  onUpdateProfile?: (updates: {
    farmerName: string;
    farmName: string;
    avatarId: FarmerProfile['avatarId'];
    customFarmer: CustomFarmerAvatar;
  }) => void;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onRestartTutorial: () => void;
  onSignInGoogle?: () => void;
  onSignInGoogleRedirect?: () => void;
  onDismissAuthNotice?: () => void;
  onSignOutGoogle?: () => void;
  onSyncCloudNow?: () => void;
  onExportBackupCode?: () => string;
  onImportBackupCode?: (code: string) => { ok: boolean; message: string };
  onOpenVisitors?: () => void;
  onOpenContact?: () => void;
  onReturnTitle: () => void;
  onResume: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  activeProfile,
  activeProfileLabel,
  initialEditTab,
  nextDayCountdown,
  musicEnabled,
  sfxEnabled,
  tutorialActive,
  cloudAccountLabel,
  authBusy,
  authNotice,
  cloudSyncBusy = false,
  cloudSyncSummary,
  isOwnerAdmin,
  onUpdateProfile,
  onToggleMusic,
  onToggleSfx,
  onRestartTutorial,
  onSignInGoogle,
  onSignInGoogleRedirect,
  onDismissAuthNotice,
  onSignOutGoogle,
  onSyncCloudNow,
  onExportBackupCode,
  onImportBackupCode,
  onOpenVisitors,
  onOpenContact,
  onReturnTitle,
  onResume,
}) => {
  const [editingProfile, setEditingProfile] = useState(
    Boolean(initialEditTab && activeProfile)
  );
  const [editTab, setEditTab] = useState<'profile' | 'farmer'>(initialEditTab ?? 'profile');
  const [farmerName, setFarmerName] = useState(activeProfile?.farmerName ?? '');
  const [farmName, setFarmName] = useState(activeProfile?.farmName ?? '');
  const [avatarId, setAvatarId] = useState<FarmerProfile['avatarId']>(
    activeProfile?.avatarId ?? 'sunflower'
  );
  const [customFarmer, setCustomFarmer] = useState<CustomFarmerAvatar>(
    sanitizeCustomFarmer(activeProfile?.customFarmer)
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [showTransferPanel, setShowTransferPanel] = useState(false);
  const [copiedBackup, setCopiedBackup] = useState(false);
  const [importCodeInput, setImportCodeInput] = useState('');
  const [importResult, setImportResult] = useState<{ ok: boolean; message: string } | null>(null);

  const openProfileEditor = (initialTab: 'profile' | 'farmer' = 'profile') => {
    if (!activeProfile) return;
    setFarmerName(activeProfile.farmerName);
    setFarmName(activeProfile.farmName);
    setAvatarId(activeProfile.avatarId);
    setCustomFarmer(sanitizeCustomFarmer(activeProfile.customFarmer));
    setFormError(null);
    setEditTab(initialTab);
    setEditingProfile(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFarmer = farmerName.trim();
    if (!cleanFarmer) {
      setEditTab('profile');
      setFormError('Please enter your farmer name.');
      return;
    }
    const cleanFarm = farmName.trim() || `${cleanFarmer}'s Farm`;
    onUpdateProfile?.({
      farmerName: cleanFarmer,
      farmName: cleanFarm,
      avatarId,
      customFarmer,
    });
    if (initialEditTab) {
      onResume();
    } else {
      setEditingProfile(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-4 overflow-y-auto overscroll-contain touch-pan-y">
      {editingProfile && activeProfile && onUpdateProfile ? (
        <form
          onSubmit={handleSaveProfile}
          className={`w-full ${
            editTab === 'farmer' ? 'max-w-3xl' : 'max-w-xl'
          } max-h-[92dvh] overflow-y-auto farm-scroll rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] p-5 shadow-2xl text-[#2B241A] space-y-4 my-auto transition-[max-width]`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-12 rounded-xl bg-[#EBF6E7] border border-[#C5DCBE] flex items-center justify-center shrink-0 overflow-hidden">
                <CustomFarmerPortrait
                  farmer={customFarmer}
                  className="w-10 h-12"
                  showBackdrop={false}
                />
              </div>
              <h2 className="font-[var(--font-display)] text-xl font-bold text-[#263A1F] truncate">
                {editTab === 'farmer' ? 'Farmer Dress-Up' : 'Edit Farmer Profile'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => (initialEditTab ? onResume() : setEditingProfile(false))}
              className="min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-bold text-[#6B5B4A] hover:bg-[#EFE6D4] cursor-pointer shrink-0"
            >
              {initialEditTab ? 'Close' : 'Back'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#EFE6D4] p-1">
            <button
              type="button"
              onClick={() => setEditTab('profile')}
              className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                editTab === 'profile'
                  ? 'bg-white text-[#263A1F] shadow-xs'
                  : 'text-[#6B5B4A] hover:text-[#263A1F]'
              }`}
            >
              1. Name &amp; Badge
            </button>
            <button
              type="button"
              onClick={() => setEditTab('farmer')}
              className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                editTab === 'farmer'
                  ? 'bg-white text-[#263A1F] shadow-xs'
                  : 'text-[#6B5B4A] hover:text-[#263A1F]'
              }`}
            >
              2. Dress Up Farmer
            </button>
          </div>

          {editTab === 'profile' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-[#5C4B3A]">
                    Farmer Name <span className="text-[#B45309]">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={18}
                    value={farmerName}
                    onChange={(e) => {
                      setFarmerName(e.target.value);
                      if (formError) setFormError(null);
                    }}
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
                        className={`min-h-[62px] px-1.5 py-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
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
            </>
          ) : (
            <CustomFarmerBuilder value={customFarmer} onChange={setCustomFarmer} />
          )}

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-[#2D5A27] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#23481E] cursor-pointer"
          >
            Save Profile Changes
          </button>
        </form>
      ) : (
        <div className="w-full max-w-sm max-h-[92dvh] overflow-y-auto farm-scroll rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] p-6 shadow-2xl text-[#2B241A] space-y-4 my-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              {activeProfile && (
                <div className="w-10 h-12 rounded-xl bg-[#EBF6E7] border border-[#C5DCBE] flex items-center justify-center shrink-0 overflow-hidden">
                  <CustomFarmerPortrait
                    farmer={activeProfile.customFarmer}
                    className="w-10 h-12"
                    showBackdrop={false}
                  />
                </div>
              )}
              <div className="min-w-0">
                <h2 className="font-[var(--font-display)] text-2xl font-bold text-[#263A1F] leading-tight">
                  Farm Paused
                </h2>
                {activeProfileLabel && (
                  <p className="text-xs font-semibold text-[#6B5B4A] mt-0.5 truncate">
                    {activeProfileLabel}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onResume}
              aria-label="Resume game"
              className="p-2 rounded-xl text-[#6B5B4A] hover:bg-[#EFE6D4] cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-1.5 text-xs text-[#6B5B4A]">
            <p>
              {cloudAccountLabel
                ? `Cloud Save is active (${cloudAccountLabel}). Your farm saves automatically online and offline.`
                : 'Your progress saves on this device. Sign in with Google below to sync your farm across devices.'}
            </p>
            {nextDayCountdown && (
              <div className="flex items-center gap-1.5 font-semibold text-[#263A1F] font-[var(--font-mono)] tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#2D5A27] shrink-0" />
                <span>Next sunrise in {nextDayCountdown} (Patience Bonus awaits!)</span>
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onResume}
              className="w-full min-h-[46px] rounded-xl bg-[#2D5A27] px-4 py-2.5 text-sm font-bold text-white inline-flex items-center justify-center gap-2 hover:bg-[#23481E] cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Resume Farming</span>
            </button>

            {activeProfile && onUpdateProfile && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => openProfileEditor('farmer')}
                  className="min-h-[44px] rounded-xl border border-[#2D5A27]/35 bg-[#EEF8EB] px-3 py-2 text-xs font-bold text-[#263A1F] inline-flex items-center justify-center gap-1.5 hover:bg-[#DFF1DA] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#2D5A27] shrink-0" />
                  <span>Custom Farmer</span>
                </button>
                <button
                  type="button"
                  onClick={() => openProfileEditor('profile')}
                  className="min-h-[44px] rounded-xl border border-[#D5C6AA] bg-white px-3 py-2 text-xs font-bold text-[#263A1F] inline-flex items-center justify-center gap-1.5 hover:bg-[#F4ECDC] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#8C6E52] shrink-0" />
                  <span>Name &amp; Icon</span>
                </button>
              </div>
            )}

            {cloudAccountLabel && onSignOutGoogle ? (
              <div className="space-y-1.5 rounded-xl border border-[#C6DFBF] bg-[#EEF8EB] px-3 py-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#263A1F] truncate">
                    <Cloud className="w-4 h-4 text-[#2D5A27] shrink-0" />
                    <span className="truncate">{cloudAccountLabel}</span>
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {onSyncCloudNow && (
                      <button
                        type="button"
                        disabled={cloudSyncBusy || authBusy}
                        onClick={onSyncCloudNow}
                        className="px-2 py-1 rounded-lg bg-[#2D5A27] text-white text-[11px] font-bold hover:bg-[#23481E] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw className={`w-3 h-3 ${cloudSyncBusy ? 'animate-spin' : ''}`} />
                        <span>{cloudSyncBusy ? 'Syncing...' : 'Sync Now'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={onSignOutGoogle}
                      className="px-2 py-1 rounded-lg border border-[#B7D4B0] bg-white text-[11px] font-bold text-[#4A3D2C] hover:bg-[#F4ECDC] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <LogOut className="w-3 h-3" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
                {cloudSyncSummary && (
                  <div className="text-[11px] font-medium text-[#3B5233]">{cloudSyncSummary}</div>
                )}
              </div>
            ) : onSignInGoogle ? (
              <div>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onSignInGoogle}
                  className="w-full min-h-[44px] rounded-xl border border-[#2D5A27]/35 bg-[#EEF8EB] px-4 py-2 text-xs font-bold text-[#263A1F] inline-flex items-center justify-center gap-2 hover:bg-[#DFF1DA] cursor-pointer disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4 text-[#2D5A27]" />
                  <span>{authBusy ? 'Signing In...' : 'Sign In with Google (Cloud Save)'}</span>
                </button>
                {authNotice && onDismissAuthNotice && (
                  <AuthNoticeBanner
                    notice={authNotice}
                    authBusy={authBusy}
                    onTryRedirect={onSignInGoogleRedirect}
                    onDismiss={onDismissAuthNotice}
                  />
                )}
              </div>
            ) : null}

            {(onExportBackupCode || onImportBackupCode) && (
              <div className="rounded-xl border border-[#DFD2B8] bg-white p-2.5 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowTransferPanel((prev) => !prev);
                    setImportResult(null);
                  }}
                  className="w-full flex items-center justify-between gap-2 text-xs font-bold text-[#4A3D2C] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-[#D97706]" />
                    <span>Backup / Transfer Farm to Another Phone</span>
                  </span>
                  <span className="text-[11px] text-[#7C5A34]">
                    {showTransferPanel ? 'Hide' : 'Open'}
                  </span>
                </button>

                {showTransferPanel && (
                  <div className="space-y-2.5 pt-1 border-t border-[#EFE6D4]">
                    {onExportBackupCode && (
                      <button
                        type="button"
                        onClick={async () => {
                          const code = onExportBackupCode();
                          try {
                            await navigator.clipboard.writeText(code);
                            setCopiedBackup(true);
                            window.setTimeout(() => setCopiedBackup(false), 2800);
                          } catch {
                            setImportResult({
                              ok: false,
                              message: 'Could not copy automatically — please try again in your browser.',
                            });
                          }
                        }}
                        className="w-full min-h-[38px] rounded-lg border border-[#2D5A27]/35 bg-[#EEF8EB] hover:bg-[#DFF1DA] px-3 py-1.5 text-xs font-bold text-[#1E4E24] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {copiedBackup ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Backup Code Copied! Text or save it for later</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy This Farm&apos;s Backup Code</span>
                          </>
                        )}
                      </button>
                    )}

                    {onImportBackupCode && (
                      <div className="space-y-1.5">
                        <textarea
                          rows={2}
                          value={importCodeInput}
                          onChange={(e) => {
                            setImportCodeInput(e.target.value);
                            if (importResult) setImportResult(null);
                          }}
                          placeholder="Paste EVFARM1:... backup code to restore a farm"
                          className="w-full rounded-lg border border-[#D5C6AA] bg-[#FAF6EC] px-2.5 py-1.5 text-[11px] font-[var(--font-mono)] text-[#2B241A] select-text resize-none"
                        />
                        {importResult && (
                          <p
                            className={`text-[11px] font-bold ${
                              importResult.ok ? 'text-[#15803D]' : 'text-[#B91C1C]'
                            }`}
                          >
                            {importResult.message}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const res = onImportBackupCode(importCodeInput);
                            setImportResult(res);
                            if (res.ok) {
                              setImportCodeInput('');
                            }
                          }}
                          className="w-full min-h-[36px] rounded-lg bg-[#D97706] hover:bg-[#B45309] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                        >
                          Restore Farm from Backup Code
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {isOwnerAdmin && onOpenVisitors && (
              <button
                type="button"
                onClick={onOpenVisitors}
                className="w-full min-h-[44px] rounded-xl border border-[#2D5A27]/35 bg-[#E7F3E4] px-4 py-2 text-xs font-bold text-[#263A1F] inline-flex items-center justify-center gap-2 hover:bg-[#D5EAD0] cursor-pointer"
              >
                <BarChart3 className="w-4 h-4 text-[#2D5A27]" />
                <span>Visitor Insights (Owner)</span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onToggleMusic}
                className="min-h-[44px] rounded-xl border border-[#D5C6AA] bg-white px-3 py-2 text-xs font-bold text-[#2B241A] inline-flex items-center justify-center gap-1.5 hover:bg-[#F4ECDC] cursor-pointer"
              >
                {musicEnabled ? <Volume2 className="w-4 h-4 text-[#2D5A27]" /> : <VolumeX className="w-4 h-4 text-[#8C6E52]" />}
                <span>{musicEnabled ? 'Music On' : 'Music Off'}</span>
              </button>
              <button
                type="button"
                onClick={onToggleSfx}
                className="min-h-[44px] rounded-xl border border-[#D5C6AA] bg-white px-3 py-2 text-xs font-bold text-[#2B241A] inline-flex items-center justify-center gap-1.5 hover:bg-[#F4ECDC] cursor-pointer"
              >
                {sfxEnabled ? <Volume2 className="w-4 h-4 text-[#2D5A27]" /> : <VolumeX className="w-4 h-4 text-[#8C6E52]" />}
                <span>{sfxEnabled ? 'Sounds On' : 'Sounds Off'}</span>
              </button>
            </div>

            {!tutorialActive && (
              <button
                type="button"
                onClick={onRestartTutorial}
                className="w-full min-h-[44px] rounded-xl border border-[#D5C6AA] bg-white px-4 py-2 text-xs font-bold text-[#2B241A] inline-flex items-center justify-center gap-2 hover:bg-[#F4ECDC] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#8C6E52]" />
                <span>Replay Farmer Clara&apos;s Tutorial</span>
              </button>
            )}

            {onOpenContact && (
              <button
                type="button"
                onClick={onOpenContact}
                className="w-full min-h-[44px] rounded-xl border border-[#D5C6AA] bg-white px-4 py-2 text-xs font-bold text-[#263A1F] inline-flex items-center justify-center gap-2 hover:bg-[#F4ECDC] cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-[#2D5A27]" />
                <span>Contact Us · AyilaAcademy Inc.</span>
              </button>
            )}

            <button
              type="button"
              onClick={onReturnTitle}
              className="w-full min-h-[44px] rounded-xl border border-[#D5C6AA] bg-[#F4ECDC] px-4 py-2 text-xs font-bold text-[#4A3D2C] inline-flex items-center justify-center gap-2 hover:bg-[#EAE0CB] cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Save &amp; Switch Profile</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface ToolLessonModalProps {
  selectedTool: ToolId;
  onSelectTool: (tool: ToolId) => void;
  onClose: () => void;
}

const TOOL_ORDER: ToolId[] = ['till', 'plant', 'water', 'compost', 'harvest'];

export const ToolLessonModal: React.FC<ToolLessonModalProps> = ({
  selectedTool,
  onSelectTool,
  onClose,
}) => {
  const lesson = TOOL_LESSONS[selectedTool];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-3 sm:p-6">
      <div className="w-full max-w-lg max-h-[88dvh] flex flex-col rounded-2xl border border-[#D5C6AA] bg-[#FBF7EE] shadow-2xl text-[#2B241A] overflow-hidden">
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[#E5D9C3] bg-[#F4ECDC]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#2D5A27] text-white flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-[#8C5A2B]">Farming Steps Explained</div>
              <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#263A1F] truncate">
                {lesson.stepTitle}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close farming step lesson"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step selector bar so kids can read every step */}
        <div className="shrink-0 flex items-center gap-1.5 overflow-x-auto overscroll-x-contain touch-pan-x px-4 py-2.5 bg-[#FAF5EA] border-b border-[#E8DEC8]">
          {TOOL_ORDER.map((id, idx) => {
            const item = TOOL_LESSONS[id];
            const active = id === selectedTool;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTool(id)}
                className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2D5A27] text-white'
                    : 'border border-[#D5C6AA] bg-white text-[#4A3D2C] hover:bg-[#EFE6D4]'
                }`}
              >
                {idx + 1}. {item.name}
              </button>
            );
          })}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-4 sm:p-5 space-y-3.5">
          <div className="rounded-2xl border border-[#DFD2B8] bg-white p-4">
            <div className="text-xs font-bold text-[#8C5A2B]">What Does It Mean?</div>
            <p className="mt-1 text-sm leading-relaxed text-[#2B241A]">{lesson.whatIsIt}</p>
          </div>

          <div className="rounded-2xl border border-[#BBD9B4] bg-[#F1F8EF] p-4">
            <div className="text-xs font-bold text-[#2D5A27]">Why Is It Important for Farming?</div>
            <p className="mt-1 text-sm leading-relaxed text-[#263A1F]">{lesson.whyImportant}</p>
          </div>

          <div className="rounded-2xl border border-[#F5D08A] bg-[#FEF9EB] p-4">
            <div className="text-xs font-bold text-[#92400E]">How To Do It</div>
            <p className="mt-1 text-sm leading-relaxed text-[#4A3D2C]">{lesson.howToDoIt}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[46px] rounded-xl bg-[#2D5A27] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#23481E] transition-colors cursor-pointer"
          >
            Got It — Back to the Field!
          </button>
        </div>
      </div>
    </div>
  );
};

interface SeedPickerModalProps {
  season: Season;
  hasGreenhouse: boolean;
  hasTractor: boolean;
  tractorScope?: 'plot' | 'row' | 'field';
  plotCount: number;
  coins: number;
  selectedCrop: CropId;
  crops: CropSpec[];
  onPickCrop: (cropId: CropId) => void;
  onClose: () => void;
}

export const SeedPickerModal: React.FC<SeedPickerModalProps> = ({
  season,
  hasGreenhouse,
  hasTractor,
  tractorScope,
  plotCount,
  coins,
  selectedCrop,
  crops,
  onPickCrop,
  onClose,
}) => {
  // Ignore residual touch/mouse ghost clicks right as the picker opens under the player's finger
  const openedAtRef = useRef<number>(performance.now());
  const isGhostClick = () => performance.now() - openedAtRef.current < 320;
  const resolvedScope = tractorScope ?? (hasTractor ? 'row' : 'plot');
  const scopeWord = resolvedScope === 'field' ? 'field' : 'row';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B241A]/55 p-3 sm:p-5"
      onClick={() => {
        if (isGhostClick()) return;
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Pick a Seed to Plant"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm max-h-[84dvh] flex flex-col rounded-2xl border-2 border-[#C9B38A] bg-[#FBF7EE] shadow-2xl text-[#2B241A] overflow-hidden"
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3 border-b border-[#E5D9C3] bg-[#F4ECDC]">
          <div className="min-w-0">
            <h2 className="font-[var(--font-display)] text-lg font-bold text-[#263A1F] leading-tight">
              Pick a Seed to Plant
            </h2>
            <p className="text-[11px] font-semibold text-[#6B5B4A] font-[var(--font-mono)] tabular-nums">
              {hasGreenhouse ? 'Greenhouse · All Seeds' : `${season} Seeds`} ·{' '}
              {hasTractor
                ? plotCount > 1
                  ? `${resolvedScope === 'field' ? 'Field Tractor' : 'Tractor Row'} (${plotCount} plots)`
                  : 'Tractor · 1 plot'
                : '1 plot · Dig, Seed & Cover'}{' '}
              · Coins ${coins}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close seed picker"
            className="min-h-[36px] min-w-[36px] rounded-xl border border-[#D5C6AA] bg-[#FBF7EE] flex items-center justify-center text-[#4A3D2C] hover:bg-[#EFE6D4] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Vertical List of Seed Options */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll p-3 space-y-2">
          {crops.map((crop) => {
            const affordable = coins >= crop.seedCost;
            const isLastPicked = selectedCrop === crop.id;
            const batchTotal = crop.seedCost * Math.max(1, plotCount);
            const helperTag =
              crop.id === 'wheat'
                ? 'Feeds Hens'
                : crop.id === 'hay'
                ? 'Feeds Cows, Goats, Sheep & Horses'
                : crop.nitrogenDelta > 0
                ? 'Restores Soil Health (+N)'
                : `Sells ~$${crop.baseSellPrice} each`;

            return (
              <button
                key={crop.id}
                type="button"
                disabled={!affordable}
                onClick={() => {
                  if (isGhostClick()) return;
                  onPickCrop(crop.id);
                }}
                className={`w-full min-h-[54px] px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                  affordable
                    ? isLastPicked
                      ? 'border-[#2D5A27] bg-[#E7F3E4] hover:bg-[#D8ECD3] cursor-pointer active:scale-[0.99]'
                      : 'border-[#DFD2B8] bg-white hover:bg-[#F5EFE2] hover:border-[#C9B38A] cursor-pointer active:scale-[0.99]'
                    : 'border-[#E6DCCB] bg-[#F4EFE4] opacity-55 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#FAF5EA] border border-[#E5D9C3] flex items-center justify-center shrink-0">
                    <ProductIcon id={crop.id} className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#263A1F] truncate">{crop.name}</div>
                    <div className="text-[11px] font-medium text-[#6B5B4A] truncate">
                      {crop.growthDays}d grow · {helperTag}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0 font-[var(--font-mono)] tabular-nums">
                  <div className="text-sm font-bold text-[#2D5A27]">${crop.seedCost}</div>
                  {hasTractor && plotCount > 1 && (
                    <div className="text-[10px] font-semibold text-[#75624E]">
                      ${batchTotal} {scopeWord}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
