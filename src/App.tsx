import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  Award,
  BarChart3,
  BookOpen,
  Clock,
  Droplets,
  Gift,
  HeartPulse,
  HelpCircle,
  Home,
  Mail,
  Menu,
  Moon,
  PawPrint,
  Plus,
  Settings,
  Shovel,
  Sparkles,
  Sprout,
  Store,
  Sun,
  Sunset,
  Tractor,
  Trophy,
  Undo2,
  Users,
  Volume2,
  VolumeX,
  Wheat,
} from 'lucide-react';
import { AnimalCareHutScreen } from './components/AnimalCareHutScreen';
import { AnimalHabitatScreen } from './components/AnimalHabitatScreen';
import { AnimalsModal } from './components/AnimalsModal';
import { AuthNoticeInfo } from './components/AuthNoticeBanner';
import { BarnAssistantModal } from './components/BarnAssistantModal';
import { BrandFooterBar, ContactUsModal } from './components/BrandFooter';
import { BullRidingModal } from './components/BullRidingModal';
import { CoFarmerFarmVisitModal } from './components/CoFarmerFarmVisitModal';
import { DailyFarmGuide, DailyGuideAction } from './components/DailyFarmGuide';
import { DigAndPlantModal } from './components/DigAndPlantModal';
import { FairAwardsModal } from './components/FairAwardsModal';
import { FarmBasketModal } from './components/FarmBasketModal';
import { FarmCanvas } from './components/FarmCanvas';
import { FarmGateQuickStrip } from './components/FarmGateQuickStrip';
import {
  AlmanacModal,
  DayReportModal,
  PauseModal,
  SeedPickerModal,
  ToolLessonModal,
  WeatherIcon,
} from './components/FarmModals';
import { CustomFarmerPortrait } from './components/CustomFarmerAvatar';
import { FarmhandIcon, FarmWorkerIcon, ScarecrowIcon } from './components/FarmIcons';
import { HenHouseScreen } from './components/HenHouseScreen';
import { HorseRodeoModal } from './components/HorseRodeoModal';
import { LeaderboardModal, TradeDraftPayload } from './components/LeaderboardModal';
import { MachineryModal } from './components/MachineryModal';
import { MarketModal, MarketTab } from './components/MarketModal';
import { NextStepDock } from './components/NextStepDock';
import { OfflineTravelNotice, PWAInstallButton, ShareAppButton } from './components/PWAInstallButton';
import { TitleScreen } from './components/TitleScreen';
import { TutorialGuide } from './components/TutorialGuide';
import { VisitorInsightsModal } from './components/VisitorInsightsModal';
import { auth, googleProvider, isOwnerAdminUser } from './firebase';
import { farmAudio, FarmSfxType } from './game/audio';
import {
  deleteFarmProfileFromCloud,
  exportFarmBackupCode,
  importFarmBackupCode,
  recordAnonymousVisit,
  saveFarmProfileToCloud,
  syncUserFarmsWithCloud,
} from './game/cloudSync';
import {
  acceptCoFarmerTrade,
  addCoFarmerByCode,
  cancelCoFarmerTrade,
  claimCoFarmerGiftBox,
  CO_FARMER_GIFT_META,
  createCoFarmerTradeOffer,
  declineCoFarmerTrade,
  getCoFarmerFarmKey,
  getTodayLocalDayKey,
  publishAllProfilesCoFarmerPresence,
  publishCoFarmerPresence,
  removeCoFarmerLink,
  sendCoFarmerGiftBox,
  settleSenderTrade,
  subscribeAllUserCoFarmerGifts,
  subscribeAllUserCoFarmerLinks,
  subscribeAllUserCoFarmerTrades,
  subscribeCoFarmerShowcases,
  toProfileCoFarmerLinks,
} from './game/coFarmers';
import { getDailyFlowSummary } from './game/dailyFlow';
import {
  CROP_LIST,
  CROPS,
  FARM_DAY_DURATION_MS,
  FARM_WORKER_MAP,
  FARM_WORKERS,
  MAX_FIELD_COUNT,
  MAX_SCARECROWS,
  PLOTS_PER_FIELD,
  PRODUCTS,
  SCARECROW_COST,
  TOOL_LESSONS,
} from './game/data';
import {
  applyCoFarmerGiftReward,
  applyPlotAction,
  breedAnimal,
  BullRideOutcome,
  buyCompostBags,
  buyHorseBrush,
  buyMachinery,
  buyNewField,
  buyScarecrow,
  canCropGrowInSeason,
  careForBabyAnimal,
  careForIllAnimalInHut,
  careForIndividualAnimal,
  careForIndividualHen,
  CareHutTreatment,
  claimDailyStarAward,
  claimDailyTodoReward,
  claimFairRibbon,
  claimPhaseBonus,
  collectDuckEgg,
  collectHenHouseEggs,
  craftHorseBrush,
  craftWoolRecipe,
  createInitialFarmState,
  deleteProfileState,
  enterCountyFairJudging,
  enterSeasonalFairContest,
  formatTimeUntilNextDay,
  getAllIllAnimals,
  getAllLocalProfileRecords,
  getClaimableFairRibbonCount,
  getCurrentRealWorldSeason,
  getFarmAssistant,
  getFarmDayPhase,
  getFarmWorkerProfile,
  getHiredWorkerCount,
  getLevelFromXp,
  getMachineryDiscountRate,
  getMachineryTier,
  getNextFieldCost,
  getRankTitle,
  getScarecrowCoverage,
  getUnbristledPigIndices,
  getUncollectedDuckIndices,
  getUngroomedHorseIndices,
  getUnmilkedCowIndices,
  getUnmilkedGoatIndices,
  getUnpatrolledOwlIndices,
  getUnplayedSheepdogIndices,
  getUnshornSheepIndices,
  getWorkerStaffingOverview,
  groomHorse,
  groomPigBristles,
  hasHiredWorker,
  hireFarmWorker,
  hireOrUpgradeFarmAssistant,
  loadFarmState,
  loadFriendsLeaderboard,
  loadProfileState,
  loadProfileSummaries,
  makeManureCompostSoil,
  mergeExternalProfileRecords,
  milkCow,
  milkGoat,
  patrolWithOwl,
  performAnimalCare,
  performNightBarnTuckIn,
  performNightFieldCheck,
  performNightForecastCheck,
  playWithSheepdog,
  recordBullRideRun,
  recordRodeoRun,
  restoreProfilesFromIndexedDB,
  RodeoRunOutcome,
  runEquipmentOperatorTillAll,
  runFarmVetCareAll,
  runFieldHandHarvestAll,
  runIrrigationTechWaterAll,
  runMarketHelperDeliverAnimalGoods,
  runPenAutoCare,
  runShearerFarrierPrep,
  runWholeBarnyardAutoCare,
  saveProfileState,
  sellProduct,
  shearSheep,
  shovelHorseManure,
  STORE_COMPOST_BAG_COST,
  syncElapsedFarmDay,
  syncSeasonToRealWorld,
  updateFarmAssistantProfile,
  updateFarmWorkerProfile,
  upgradeAnimalPen,
} from './game/engine';
import {
  ActiveModal,
  AnimalType,
  BullRideDifficulty,
  CanvasEffectEvent,
  CoFarmerFarmShowcase,
  CoFarmerGiftRecord,
  CoFarmerGiftType,
  CoFarmerLinkRecord,
  CoFarmerTradeRecord,
  CraftedWoolProductId,
  CropId,
  CustomFarmerAvatar,
  FarmDayPhase,
  FarmerProfile,
  FarmState,
  FarmTab,
  FarmWorkerId,
  GameScreen,
  LeaderboardEntry,
  MachineryId,
  PlotState,
  ProductId,
  RawCoFarmerLinkDoc,
  RodeoEventId,
  SaleLesson,
  SavedProfileSummary,
  SeasonalFairEntry,
  ToolId,
} from './game/types';

interface FieldUndoEntry {
  previousPlots: PlotState[];
  coinDelta: number;
  spentDelta: number;
  xpDelta: number;
  compostDelta: number;
  rotatedDelta: number;
  previousTutorialStep: number;
  actionKind: 'till' | 'plant' | 'water' | 'compost';
  summary: string;
}

const MAX_FIELD_UNDO_STEPS = 15;

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const [farm, setFarm] = useState<FarmState | null>(() => loadFarmState());
  const [profileSummaries, setProfileSummaries] = useState<SavedProfileSummary[]>(() =>
    loadProfileSummaries()
  );

  const [activeTab, setActiveTab] = useState<FarmTab>('fields');
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [menuDropdownOpen, setMenuDropdownOpen] = useState<boolean>(false);
  const [crewInitialTab, setCrewInitialTab] = useState<'assistant' | 'workers'>('assistant');
  const [pauseInitialEditTab, setPauseInitialEditTab] = useState<'profile' | 'farmer' | undefined>(
    undefined
  );
  const [focusedAnimal, setFocusedAnimal] = useState<AnimalType | null>(null);
  const [pendingPlantPlot, setPendingPlantPlot] = useState<number | null>(null);
  const [pendingPlantCrop, setPendingPlantCrop] = useState<CropId | null>(null);
  const [seedPickerPlot, setSeedPickerPlot] = useState<number | null>(null);
  const [openHabitat, setOpenHabitat] = useState<AnimalType | null>(null);
  const [habitatAnimalIndex, setHabitatAnimalIndex] = useState<number | null>(null);
  const [rodeoInitialHorseIndex, setRodeoInitialHorseIndex] = useState<number | null>(null);
  const [bullRidingInitialIndex, setBullRidingInitialIndex] = useState<number>(0);
  const [openCareHut, setOpenCareHut] = useState<boolean>(false);
  const [showToolLesson, setShowToolLesson] = useState<boolean>(false);
  const [lastSaleLesson, setLastSaleLesson] = useState<SaleLesson | null>(null);
  const [marketHighlightProduct, setMarketHighlightProduct] = useState<ProductId | null>(null);
  const [marketInitialSubTab, setMarketInitialSubTab] = useState<MarketTab>('goods');
  const [friends] = useState<LeaderboardEntry[]>(() => loadFriendsLeaderboard());
  const [effectsQueue, setEffectsQueue] = useState<CanvasEffectEvent[]>([]);

  const [musicEnabled, setMusicEnabled] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!menuDropdownOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuDropdownOpen]);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [showCreateProfile, setShowCreateProfile] = useState<boolean>(false);
  const [fieldUndoStack, setFieldUndoStack] = useState<FieldUndoEntry[]>([]);
  const fieldsScrollRef = useRef<HTMLDivElement | null>(null);
  const tabHistoryRef = useRef<FarmTab[]>([]);
  const lastExitBackAtRef = useRef<number>(0);

  // Gentle daily-flow next-step & toddler dwell/repeat-tap awareness
  const [nextDockCollapsed, setNextDockCollapsed] = useState<boolean>(true);
  const [nudgeReason, setNudgeReason] = useState<'dwell' | 'repeatTap' | 'areaDone' | null>(null);
  const [overlayBannerDismissedArea, setOverlayBannerDismissedArea] = useState<string | null>(null);
  const [breakIdeaOffset, setBreakIdeaOffset] = useState<number>(0);
  const [dwellResetTick, setDwellResetTick] = useState<number>(0);
  const repeatTapStateRef = useRef<{
    areaKey: string;
    targetSig: string;
    sameTargetCount: number;
    areaTapCount: number;
    lastTapAt: number;
    completedAtStart: number;
  }>({
    areaKey: '',
    targetSig: '',
    sameTargetCount: 0,
    areaTapCount: 0,
    lastTapAt: 0,
    completedAtStart: 0,
  });
  const prevDailyCompletedRef = useRef<number | null>(null);
  const prevAreaKeyRef = useRef<string>('');
  const autoSwitchTimerRef = useRef<number | null>(null);
  const prevTutorialStepRef = useRef<number | null>(null);

  const clearAutoSwitchTimer = useCallback(() => {
    if (autoSwitchTimerRef.current !== null) {
      window.clearTimeout(autoSwitchTimerRef.current);
      autoSwitchTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearAutoSwitchTimer(), [clearAutoSwitchTimer]);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState<boolean>(false);
  const [authNotice, setAuthNotice] = useState<AuthNoticeInfo | null>(null);
  const [cloudSyncBusy, setCloudSyncBusy] = useState<boolean>(false);
  const [cloudSyncSummary, setCloudSyncSummary] = useState<string | null>(null);
  const authUserRef = useRef<User | null>(null);
  const farmRef = useRef<FarmState | null>(farm);
  const screenRef = useRef<GameScreen>(screen);
  const cloudSaveTimerRef = useRef<number | null>(null);

  // Real-time Firestore per-profile Co-Farmers state
  const [allUserCoFarmerLinks, setAllUserCoFarmerLinks] = useState<RawCoFarmerLinkDoc[]>([]);
  const [coFarmerFarms, setCoFarmerFarms] = useState<Record<string, CoFarmerFarmShowcase>>({});
  const [allUserCoFarmerTrades, setAllUserCoFarmerTrades] = useState<CoFarmerTradeRecord[]>([]);
  const [allUserCoFarmerGifts, setAllUserCoFarmerGifts] = useState<CoFarmerGiftRecord[]>([]);
  const [visitingCoFarmerKey, setVisitingCoFarmerKey] = useState<string | null>(null);
  const [coFarmersSubTab, setCoFarmersSubTab] = useState<'cofarmers' | 'trades' | 'board'>('cofarmers');
  const [coFarmersTradeTargetKey, setCoFarmersTradeTargetKey] = useState<string | null>(null);
  const settlingTradeIdsRef = useRef<Set<string>>(new Set());
  const busyTradeIdsRef = useRef<Set<string>>(new Set());
  const claimingGiftIdsRef = useRef<Set<string>>(new Set());

  const activeFarmKey = useMemo(
    () =>
      authUser && authUser.emailVerified && farm
        ? getCoFarmerFarmKey(authUser.uid, farm.profile.id)
        : '',
    [authUser, farm?.profile.id]
  );

  const coFarmerLinks = useMemo<CoFarmerLinkRecord[]>(
    () => toProfileCoFarmerLinks(allUserCoFarmerLinks, activeFarmKey),
    [allUserCoFarmerLinks, activeFarmKey]
  );

  const coFarmerTrades = useMemo<CoFarmerTradeRecord[]>(
    () =>
      activeFarmKey
        ? allUserCoFarmerTrades.filter(
            (t) => t.fromFarmKey === activeFarmKey || t.toFarmKey === activeFarmKey
          )
        : [],
    [allUserCoFarmerTrades, activeFarmKey]
  );

  const unopenedPorchGifts = useMemo<CoFarmerGiftRecord[]>(
    () =>
      activeFarmKey
        ? allUserCoFarmerGifts.filter(
            (g) => g.toFarmKey === activeFarmKey && g.status === 'unopened'
          )
        : [],
    [allUserCoFarmerGifts, activeFarmKey]
  );

  const giftedTodayTargetKeys = useMemo<Set<string>>(() => {
    const set = new Set<string>();
    if (!activeFarmKey) return set;
    const todayKey = getTodayLocalDayKey();
    allUserCoFarmerGifts.forEach((g) => {
      if (g.fromFarmKey === activeFarmKey && g.dayKey === todayKey) {
        set.add(g.toFarmKey);
      }
    });
    return set;
  }, [allUserCoFarmerGifts, activeFarmKey]);

  const navStateRef = useRef({
    screen,
    activeTab,
    activeModal,
    seedPickerPlot,
    pendingPlantPlot,
    showToolLesson,
    openCareHut,
    openHabitat,
    showCreateProfile,
    visitingCoFarmerKey,
  });
  navStateRef.current = {
    screen,
    activeTab,
    activeModal,
    seedPickerPlot,
    pendingPlantPlot,
    showToolLesson,
    openCareHut,
    openHabitat,
    showCreateProfile,
    visitingCoFarmerKey,
  };

  const isOwnerAdmin = useMemo(() => isOwnerAdminUser(authUser), [authUser]);

  useEffect(() => {
    farmRef.current = farm;
  }, [farm]);

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  useEffect(() => {
    authUserRef.current = authUser;
  }, [authUser]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  const refreshProfiles = useCallback(() => {
    setProfileSummaries(loadProfileSummaries());
  }, []);

  const flushFarmSave = useCallback((target?: FarmState | null) => {
    const activeFarm = target ?? farmRef.current;
    if (!activeFarm) return;
    saveProfileState(activeFarm);
    const updatedSummaries = loadProfileSummaries();
    setProfileSummaries(updatedSummaries);

    const user = authUserRef.current;
    if (user && user.emailVerified) {
      if (cloudSaveTimerRef.current) {
        window.clearTimeout(cloudSaveTimerRef.current);
        cloudSaveTimerRef.current = null;
      }
      void saveFarmProfileToCloud(user, activeFarm, Date.now(), updatedSummaries.length).catch((err) => {
        console.error('Cloud farm save failed:', err);
      });
      void publishCoFarmerPresence(user, activeFarm).catch((err) => {
        console.error('Co-Farmer showcase publish failed:', err);
      });
    }
  }, []);

  // Restore local backup from IndexedDB if localStorage was cleared by the browser
  useEffect(() => {
    if (loadProfileSummaries().length > 0) return;
    let cancelled = false;
    void restoreProfilesFromIndexedDB().then((restored) => {
      if (cancelled || !restored) return;
      mergeExternalProfileRecords(restored);
      setProfileSummaries(loadProfileSummaries());
      setFarm((prev) => prev ?? loadFarmState());
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const runCloudSync = useCallback(
    async (user: User, manualTrigger = false) => {
      if (!user.emailVerified) {
        setCloudSyncSummary('Please verify your Google email to use Cloud Save.');
        return;
      }
      setCloudSyncBusy(true);
      setCloudSyncSummary('Syncing with Google Cloud...');
      try {
        const localRecords = getAllLocalProfileRecords();
        const activeFarm = farmRef.current;
        if (activeFarm && screenRef.current === 'PLAYING') {
          const existingLocalTs = localRecords[activeFarm.profile.id]?.lastPlayedAt;
          localRecords[activeFarm.profile.id] = {
            state: activeFarm,
            lastPlayedAt: existingLocalTs ?? Date.now(),
          };
        }

        const result = await syncUserFarmsWithCloud(user, localRecords);
        mergeExternalProfileRecords(result.merged);
        const summaries = loadProfileSummaries();
        setProfileSummaries(summaries);

        if (activeFarm) {
          const syncedActive = result.merged[activeFarm.profile.id];
          if (syncedActive && result.restoredCount > 0) {
            setFarm(syncedActive.state);
          }
        } else if (summaries.length > 0) {
          setFarm(loadProfileState(summaries[0].id));
        }

        // Publish per-profile Co-Farmer codes & showcases for all profiles on this Google account
        void publishAllProfilesCoFarmerPresence(user, result.merged);

        if (result.cloudCount > 0) {
          const msg =
            result.restoredCount > 0
              ? `Loaded ${result.restoredCount} farm${result.restoredCount === 1 ? '' : 's'} from Google Cloud!`
              : `Synced · ${summaries.length} farm${summaries.length === 1 ? '' : 's'} backed up in Google Cloud`;
          setCloudSyncSummary(msg);
          if (manualTrigger || result.restoredCount > 0) {
            showToast(msg);
          }
        } else if (result.uploadedCount > 0) {
          const msg = `Backed up ${result.uploadedCount} farm${result.uploadedCount === 1 ? '' : 's'} to Google Cloud`;
          setCloudSyncSummary(msg);
          if (manualTrigger) {
            showToast(msg);
          }
        } else {
          const msg = 'No cloud saves found under this Google account in this app yet.';
          setCloudSyncSummary(msg);
          if (manualTrigger) {
            showToast(msg);
          }
        }
      } catch (err) {
        console.error('Cloud profile sync failed:', err);
        setCloudSyncSummary('Cloud sync paused — tap Sync Now to retry.');
        if (manualTrigger) {
          showToast('Could not reach Google Cloud right now. Check your connection and tap Sync Now.');
        }
      } finally {
        setCloudSyncBusy(false);
      }
    },
    [showToast]
  );

  const handleImportBackupCode = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const restored = importFarmBackupCode(rawCode);
      if (!restored) {
        return {
          ok: false,
          message: 'That backup code was not recognized. Make sure you copied the full EVFARM1:... code.',
        };
      }
      saveProfileState(restored);
      const updatedSummaries = loadProfileSummaries();
      setProfileSummaries(updatedSummaries);
      setFarm(restored);
      const user = authUserRef.current;
      if (user && user.emailVerified) {
        void saveFarmProfileToCloud(user, restored, Date.now(), updatedSummaries.length).catch((err) => {
          console.error('Cloud upload after backup import failed:', err);
        });
        void publishCoFarmerPresence(user, restored).catch((err) => {
          console.error('Co-Farmer publish after backup import failed:', err);
        });
      }
      farmAudio.playSfx('coin');
      const msg = `Restored ${restored.profile.farmerName}'s farm (Lv ${restored.level}, $${restored.coins})!`;
      showToast(msg);
      return { ok: true, message: msg };
    },
    [showToast]
  );

  // Subscribe to Firebase Auth, record anonymous visit, and sync user's private cloud farms
  useEffect(() => {
    let visitRecorded = false;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      authUserRef.current = user;

      if (!visitRecorded) {
        visitRecorded = true;
        void recordAnonymousVisit(Boolean(user)).catch((err) => {
          console.error('Visit log skipped:', err);
        });
      }

      if (user && user.emailVerified) {
        setAuthNotice(null);
        void runCloudSync(user, false);
      } else {
        setCloudSyncSummary(null);
      }
    });
    return () => unsubscribe();
  }, [runCloudSync]);

  // Complete full-page Google Sign-In redirect results on mobile phones
  useEffect(() => {
    let active = true;
    void getRedirectResult(auth)
      .then((cred) => {
        if (!active || !cred?.user) return;
        setAuthNotice(null);
        showToast(
          `Signed in as ${cred.user.displayName || cred.user.email}! Your farm progress is now backed up to the cloud.`
        );
      })
      .catch((err) => {
        if (!active) return;
        const code = (err as { code?: string })?.code || '';
        console.error('Google redirect sign-in error:', code, err);
        if (code === 'auth/unauthorized-domain') {
          const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
          setAuthNotice({
            title: 'Domain needs to be authorized for Google Sign-In',
            message:
              'Add this app domain under Firebase Console -> Authentication -> Settings -> Authorized domains, then tap Sign In again.',
            code,
            unauthorizedDomain: host,
          });
        } else if (code && code !== 'auth/no-auth-event') {
          setAuthNotice({
            title: 'Google Sign-In did not finish',
            message: `Your browser returned (${code}). If you are using an in-app browser or Home Screen app, try opening the farm link in Safari or Chrome.`,
            code,
          });
        }
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleSignInGoogleRedirect = useCallback(async () => {
    const isTopLevel = typeof window === 'undefined' || window.top === window.self;
    if (!isTopLevel) {
      setAuthNotice({
        title: 'Open in your phone browser to use Full-Page Sign-In',
        message:
          'Google blocks full-page redirect inside embedded frames. Tap Share to copy the link and open it directly in Safari or Chrome, or allow popups.',
      });
      return;
    }
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      console.error('Google Redirect Sign-In error:', code, err);
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      if (code === 'auth/unauthorized-domain') {
        setAuthNotice({
          title: 'Domain needs to be authorized for Google Sign-In',
          message:
            'Add this app domain under Firebase Console -> Authentication -> Settings -> Authorized domains, then try again.',
          code,
          unauthorizedDomain: host,
        });
      } else {
        setAuthNotice({
          title: 'Could not open Google Sign-In',
          message: `Please try opening the app directly in Safari or Chrome (${code || 'sign-in error'}).`,
          code,
        });
      }
      setAuthBusy(false);
    }
  }, []);

  const handleSignInGoogle = useCallback(async () => {
    const startedAt = Date.now();
    const isTopLevel = typeof window === 'undefined' || window.top === window.self;
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user) {
        setAuthNotice(null);
        showToast(
          `Signed in as ${cred.user.displayName || cred.user.email}! Your farm progress is now backed up to the cloud.`
        );
      }
    } catch (err) {
      const elapsedMs = Date.now() - startedAt;
      const code = (err as { code?: string })?.code || '';
      console.error('Google Sign-In error:', code, err);
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';

      if (code === 'auth/unauthorized-domain') {
        const msg = `Google Sign-In blocked: ${host} must be added to Authorized domains in Firebase Console.`;
        setAuthNotice({
          title: 'This app URL needs to be added to Firebase Authorized domains',
          message:
            'Because this app is on a new URL, add the domain below in Firebase Console -> Authentication -> Settings -> Authorized domains.',
          code,
          unauthorizedDomain: host,
        });
        showToast(msg);
      } else if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        if (isTopLevel) {
          try {
            await signInWithRedirect(auth, googleProvider);
            return;
          } catch (redirectErr) {
            console.error('Fallback redirect sign-in failed:', redirectErr);
          }
        }
        setAuthNotice({
          title: 'Your phone blocked the Google Sign-In popup',
          message:
            'Allow popups for this site or tap Full-Page Google Sign-In below so Google opens directly instead of in a popup.',
          code,
          canTryRedirect: isTopLevel,
        });
        showToast('Google Sign-In popup was blocked on your phone.');
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        if (elapsedMs < 3500) {
          setAuthNotice({
            title: 'Google Sign-In popup closed quickly on your phone',
            message: isTopLevel
              ? 'Mobile browsers and Home Screen apps sometimes close sign-in popups automatically. Tap "Use Full-Page Google Sign-In" below instead (or open the app directly in Safari/Chrome).'
              : 'Your phone browser closed the sign-in popup immediately. Try allowing popups or opening the app link directly in Safari or Chrome.',
            code,
            canTryRedirect: isTopLevel,
          });
        }
      } else {
        setAuthNotice({
          title: 'Could not complete Google Sign-In',
          message: isTopLevel
            ? `Try "Use Full-Page Google Sign-In" below, or check your connection (${code || 'error'}).`
            : `Please try again (${code || 'error'}).`,
          code,
          canTryRedirect: isTopLevel,
        });
        showToast('Could not complete Google Sign-In. Please try again.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, [showToast]);

  const handleSignOutGoogle = useCallback(async () => {
    setAuthBusy(true);
    try {
      flushFarmSave();
      await signOut(auth);
      setActiveModal((prev) => (prev === 'visitors' ? 'none' : prev));
      showToast('Signed out of Cloud Save. Local device saves remain available.');
    } catch {
      showToast('Unable to sign out right now.');
    } finally {
      setAuthBusy(false);
    }
  }, [flushFarmSave, showToast]);

  // Persist active profile state locally on every update + debounced cloud sync while playing
  useEffect(() => {
    if (screen === 'PLAYING' && farm) {
      saveProfileState(farm);
      const summaries = loadProfileSummaries();
      setProfileSummaries(summaries);

      if (authUser && authUser.emailVerified) {
        if (cloudSaveTimerRef.current) {
          window.clearTimeout(cloudSaveTimerRef.current);
        }
        const snapshot = farm;
        const count = summaries.length;
        cloudSaveTimerRef.current = window.setTimeout(() => {
          cloudSaveTimerRef.current = null;
          void saveFarmProfileToCloud(authUser, snapshot, Date.now(), count).catch((err) => {
            console.error('Auto cloud save failed:', err);
          });
          void publishCoFarmerPresence(authUser, snapshot).catch((err) => {
            console.error('Auto Co-Farmer sync failed:', err);
          });
        }, 900);
      }
    }
  }, [farm, screen, authUser]);

  // Publish initial Co-Farmer presence once signed in with an active profile (even on Title Screen)
  useEffect(() => {
    if (!authUser || !authUser.emailVerified || !farm) return;
    void publishCoFarmerPresence(authUser, farm).catch((err) => {
      console.error('Initial Co-Farmer presence publish failed:', err);
    });
  }, [authUser, farm?.profile.id]);

  // Subscribe to real-time bidirectional Co-Farmer links and trades across all profiles under this Google account
  useEffect(() => {
    if (!authUser || !authUser.emailVerified) {
      setAllUserCoFarmerLinks([]);
      setCoFarmerFarms({});
      setAllUserCoFarmerTrades([]);
      setAllUserCoFarmerGifts([]);
      setVisitingCoFarmerKey(null);
      return;
    }

    const unsubLinks = subscribeAllUserCoFarmerLinks(authUser, (links) => {
      setAllUserCoFarmerLinks(links);
    });
    const unsubTrades = subscribeAllUserCoFarmerTrades(authUser, (trades) => {
      setAllUserCoFarmerTrades(trades);
    });
    const unsubGifts = subscribeAllUserCoFarmerGifts(authUser, (gifts) => {
      setAllUserCoFarmerGifts(gifts);
    });

    return () => {
      unsubLinks();
      unsubTrades();
      unsubGifts();
    };
  }, [authUser]);

  // Subscribe live to each connected Co-Farmer profile's read-only showcase farm
  const coFarmerKeysStr = useMemo(
    () => coFarmerLinks.map((l) => l.coFarmerFarmKey).sort().join(','),
    [coFarmerLinks]
  );

  useEffect(() => {
    if (!authUser || !authUser.emailVerified || !coFarmerKeysStr) {
      setCoFarmerFarms({});
      return;
    }
    const keys = coFarmerKeysStr.split(',').filter(Boolean);
    return subscribeCoFarmerShowcases(keys, (farmsByKey) => {
      setCoFarmerFarms(farmsByKey);
    });
  }, [authUser, coFarmerKeysStr]);

  // Automatically settle outgoing trades strictly for the currently active farmer profile
  useEffect(() => {
    if (!authUser || !authUser.emailVerified || !farm || !activeFarmKey) return;

    const readyToSettle = coFarmerTrades.filter(
      (t) =>
        t.fromFarmKey === activeFarmKey &&
        !t.senderSettled &&
        (t.status === 'accepted' || t.status === 'declined') &&
        !settlingTradeIdsRef.current.has(t.tradeId)
    );

    if (readyToSettle.length === 0) return;

    readyToSettle.forEach((trade) => {
      settlingTradeIdsRef.current.add(trade.tradeId);
      const nextStatus = trade.status === 'accepted' ? 'completed' : 'refunded';

      void (async () => {
        try {
          await settleSenderTrade(trade.tradeId, nextStatus);
          setFarm((prev) => {
            if (!prev) return prev;
            const nextBarn = { ...prev.barn };
            let nextCoins = prev.coins;

            if (trade.status === 'accepted') {
              if (trade.requestKind === 'coins') {
                nextCoins += trade.requestQty;
              } else if (trade.requestKind === 'item' && trade.requestItemId !== 'none') {
                nextBarn[trade.requestItemId] = (nextBarn[trade.requestItemId] || 0) + trade.requestQty;
              }
            } else {
              // Declined: refund the sender's escrowed offer
              if (trade.offerKind === 'coins') {
                nextCoins += trade.offerQty;
              } else if (trade.offerKind === 'item' && trade.offerItemId !== 'none') {
                nextBarn[trade.offerItemId] = (nextBarn[trade.offerItemId] || 0) + trade.offerQty;
              }
            }

            const updated: FarmState = {
              ...prev,
              coins: nextCoins,
              barn: nextBarn,
            };
            saveProfileState(updated);
            return updated;
          });

          if (trade.status === 'accepted') {
            farmAudio.playSfx('coin');
            const receivedLabel =
              trade.requestKind === 'gift'
                ? 'your gift!'
                : trade.requestKind === 'coins'
                ? `$${trade.requestQty.toLocaleString()} coins!`
                : `${trade.requestQty} ${trade.requestItemId !== 'none' ? PRODUCTS[trade.requestItemId].name : ''}!`;
            showToast(
              trade.requestKind === 'gift'
                ? `${trade.toFarmerName} accepted ${receivedLabel}`
                : `${trade.toFarmerName} accepted your trade! Received ${receivedLabel}`
            );
          } else {
            showToast(`${trade.toFarmerName} declined your trade offer — your items were returned.`);
          }
        } catch (err) {
          console.error('Failed to settle Co-Farmer trade:', err);
        } finally {
          settlingTradeIdsRef.current.delete(trade.tradeId);
        }
      })();
    });
  }, [authUser, farm, activeFarmKey, coFarmerTrades, showToast]);

  // Flush local + cloud save whenever the user switches tabs, backgrounds, or leaves the app
  useEffect(() => {
    const flushIfPlaying = () => {
      if (screenRef.current === 'PLAYING' && farmRef.current) {
        flushFarmSave(farmRef.current);
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushIfPlaying();
      }
    };
    window.addEventListener('pagehide', flushIfPlaying);
    window.addEventListener('beforeunload', flushIfPlaying);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', flushIfPlaying);
      window.removeEventListener('beforeunload', flushIfPlaying);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [flushFarmSave]);

  // Keep seasonal background music synchronized with current farm season
  useEffect(() => {
    if (farm) {
      farmAudio.setSeason(farm.season);
    }
  }, [farm]);

  const handleToggleMusic = useCallback(() => {
    setMusicEnabled((prev) => {
      const next = !prev;
      farmAudio.setMusicEnabled(next);
      return next;
    });
  }, []);

  const handleToggleSfx = useCallback(() => {
    setSfxEnabled((prev) => {
      const next = !prev;
      farmAudio.setSfxEnabled(next);
      return next;
    });
  }, []);

  const handleSelectProfile = useCallback(
    (profileId: string) => {
      const loaded = loadProfileState(profileId);
      if (!loaded) return;
      const now = Date.now();
      const synced = syncElapsedFarmDay(loaded, now);
      setNowMs(now);
      setFarm(synced.state);
      flushFarmSave(synced.state);
      setFieldUndoStack([]);
      tabHistoryRef.current = [];
      setScreen('PLAYING');
      setActiveTab('fields');
      setActiveModal(synced.advanced ? 'dayReport' : 'none');
      setLastSaleLesson(null);
      setOpenHabitat(null);
      setHabitatAnimalIndex(null);
      setSeedPickerPlot(null);
      farmAudio.unlockAndStartMusic(synced.state.season);
      farmAudio.playSfx(synced.advanced ? 'day' : 'click');
    },
    [flushFarmSave]
  );

  const handleCreateProfile = useCallback(
    (profile: FarmerProfile, withTutorial: boolean) => {
      const fresh = createInitialFarmState({ ...profile, isGuest: false }, withTutorial);
      setFarm(fresh);
      flushFarmSave(fresh);
      setFieldUndoStack([]);
      tabHistoryRef.current = [];
      setScreen('PLAYING');
      setActiveTab('fields');
      setActiveModal('none');
      setLastSaleLesson(null);
      setOpenHabitat(null);
      setHabitatAnimalIndex(null);
      setSeedPickerPlot(null);
      farmAudio.unlockAndStartMusic(fresh.season);
      farmAudio.playSfx('day');
    },
    [flushFarmSave]
  );

  const handleUpdateProfile = useCallback(
    (
      profileId: string,
      updates: {
        farmerName: string;
        farmName: string;
        avatarId: FarmerProfile['avatarId'];
        customFarmer?: CustomFarmerAvatar;
      }
    ) => {
      const cleanFarmer = updates.farmerName.trim();
      if (!cleanFarmer) return;
      const cleanFarm = updates.farmName.trim() || `${cleanFarmer}'s Farm`;

      const currentActive = farmRef.current;
      if (currentActive && currentActive.profile.id === profileId) {
        const updatedActive: FarmState = {
          ...currentActive,
          profile: {
            ...currentActive.profile,
            farmerName: cleanFarmer,
            farmName: cleanFarm,
            avatarId: updates.avatarId,
            ...(updates.customFarmer ? { customFarmer: { ...updates.customFarmer } } : {}),
          },
        };
        setFarm(updatedActive);
        flushFarmSave(updatedActive);
      } else {
        const stored = loadProfileState(profileId);
        if (!stored) return;
        const updatedStored: FarmState = {
          ...stored,
          profile: {
            ...stored.profile,
            farmerName: cleanFarmer,
            farmName: cleanFarm,
            avatarId: updates.avatarId,
            ...(updates.customFarmer ? { customFarmer: { ...updates.customFarmer } } : {}),
          },
        };
        saveProfileState(updatedStored);
        const updatedSummaries = loadProfileSummaries();
        setProfileSummaries(updatedSummaries);
        const user = authUserRef.current;
        if (user && user.emailVerified) {
          void saveFarmProfileToCloud(user, updatedStored, Date.now(), updatedSummaries.length).catch(
            (err) => {
              console.error('Cloud profile update failed:', err);
            }
          );
          void publishCoFarmerPresence(user, updatedStored).catch((err) => {
            console.error('Co-Farmer presence update failed:', err);
          });
        }
      }

      farmAudio.playSfx('click');
      showToast(`Updated ${cleanFarmer}'s farmer profile!`);
    },
    [flushFarmSave, showToast]
  );

  const handleDeleteProfile = useCallback(
    (profileId: string) => {
      deleteProfileState(profileId);
      const remaining = loadProfileSummaries();
      setFarm((prev) => (prev?.profile.id === profileId ? loadFarmState() : prev));
      setProfileSummaries(remaining);
      const user = authUserRef.current;
      if (user && user.emailVerified) {
        void deleteFarmProfileFromCloud(user, profileId, remaining.length).catch((err) => {
          console.error('Cloud farm delete failed:', err);
        });
      }
    },
    []
  );

  const handleConsumeEffects = useCallback(() => {
    setEffectsQueue([]);
  }, []);

  const handleSelectTool = useCallback((tool: ToolId) => {
    clearAutoSwitchTimer();
    farmAudio.playSfx('click');
    setActiveTab('fields');
    if (tool !== 'plant') {
      setSeedPickerPlot(null);
    }
    setFarm((prev) => (prev ? { ...prev, selectedTool: tool } : prev));
  }, [clearAutoSwitchTimer]);

  const navigateToTab = useCallback(
    (nextTab: FarmTab) => {
      clearAutoSwitchTimer();
      setActiveTab((prevTab) => {
        if (prevTab !== nextTab) {
          const hist = tabHistoryRef.current;
          if (hist[hist.length - 1] !== prevTab) {
            hist.push(prevTab);
            if (hist.length > 12) hist.shift();
          }
        }
        return nextTab;
      });
    },
    [clearAutoSwitchTimer]
  );

  const handleGoToFieldsFromAnywhere = useCallback(() => {
    farmAudio.playSfx('click');
    setOpenHabitat(null);
    setHabitatAnimalIndex(null);
    setOpenCareHut(false);
    setActiveModal('none');
    setPauseInitialEditTab(undefined);
    setSeedPickerPlot(null);
    navigateToTab('fields');
    window.setTimeout(() => {
      if (fieldsScrollRef.current) {
        fieldsScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 60);
  }, [navigateToTab]);

  const handleSelectTab = useCallback(
    (tab: FarmTab) => {
      farmAudio.playSfx('click');
      const switchingIntoFields = tab === 'fields' && activeTab !== 'fields';
      navigateToTab(tab);
      if (tab !== 'market') {
        setMarketHighlightProduct(null);
      }
      if (tab === 'animals') {
        setFocusedAnimal(null);
      }
      if (switchingIntoFields && farm) {
        const hasThirstyCrops = farm.plots.some(
          (p) =>
            p.stage === 'planted' &&
            p.cropId &&
            !p.withered &&
            !p.wateredToday &&
            p.growthDays < CROPS[p.cropId].growthDays
        );
        if (hasThirstyCrops) {
          setSeedPickerPlot(null);
          setFarm((prev) => (prev ? { ...prev, selectedTool: 'water' } : prev));
        }
      }
      if (tab === 'machinery' && farm?.tutorialActive && farm.tutorialStep === 7) {
        setFarm((prev) =>
          prev
            ? {
                ...prev,
                coins: prev.coins + 100,
                xp: prev.xp + 50,
                tutorialActive: false,
                tutorialStep: 8,
              }
            : prev
        );
        farmAudio.playSfx('levelUp');
        showToast('Junior Farmer Ribbon Earned! +$100 Bonus Coins & +50 XP — happy farming!');
      }
    },
    [activeTab, farm, navigateToTab, showToast]
  );

  const handleOpenMarketWithProduct = useCallback(
    (productId?: ProductId) => {
      farmAudio.playSfx('click');
      setMarketInitialSubTab('goods');
      setMarketHighlightProduct(productId ?? null);
      navigateToTab('market');
    },
    [navigateToTab]
  );

  const executePlotAction = useCallback(
    (plotIndex: number, cropOverride?: CropId, toolOverride?: ToolId) => {
      if (!farm) return;
      farmAudio.unlockAndStartMusic(farm.season);
      const toolUsed = toolOverride ?? farm.selectedTool;
      const stateForAction =
        toolOverride && toolOverride !== farm.selectedTool
          ? { ...farm, selectedTool: toolOverride }
          : farm;
      const outcome = applyPlotAction(stateForAction, plotIndex, cropOverride);
      if (outcome.state !== stateForAction) {
        if (toolUsed === 'harvest') {
          setFieldUndoStack([]);
        } else if (
          toolUsed === 'till' ||
          toolUsed === 'plant' ||
          toolUsed === 'water' ||
          toolUsed === 'compost'
        ) {
          const coinDelta = Math.max(0, farm.coins - outcome.state.coins);
          const spentDelta = Math.max(0, outcome.state.stats.totalSpent - farm.stats.totalSpent);
          const xpDelta = Math.max(0, outcome.state.xp - farm.xp);
          const compostDelta = Math.max(0, farm.compostBags - outcome.state.compostBags);
          const rotatedDelta = Math.max(
            0,
            outcome.state.stats.cropsRotatedCount - farm.stats.cropsRotatedCount
          );
          const plotsChanged = Math.max(
            1,
            outcome.effects.filter((ef) => ef.plotIndex !== undefined).length
          );
          const cropName = CROPS[cropOverride ?? farm.selectedCrop].name;
          const summary =
            toolUsed === 'plant'
              ? `planting ${plotsChanged > 1 ? `${plotsChanged} ` : ''}${cropName}${
                  coinDelta > 0 ? ` (+$${coinDelta} refunded)` : ''
                }`
              : toolUsed === 'till'
              ? plotsChanged > 1
                ? `prepping ${plotsChanged} plots (returned to grass)`
                : 'prepping plot (returned to grass)'
              : toolUsed === 'compost'
              ? compostDelta > 1
                ? `composting ${compostDelta} plots (+${compostDelta} bags returned)`
                : 'adding compost (+1 bag returned)'
              : plotsChanged > 1
              ? `watering ${plotsChanged} plots`
              : 'watering plot';

          const entry: FieldUndoEntry = {
            previousPlots: farm.plots.map((p) => ({ ...p })),
            coinDelta,
            spentDelta,
            xpDelta,
            compostDelta,
            rotatedDelta,
            previousTutorialStep: farm.tutorialStep,
            actionKind: toolUsed,
            summary,
          };
          setFieldUndoStack((prev) => [...prev.slice(-(MAX_FIELD_UNDO_STEPS - 1)), entry]);
        }

        // Smooth intra-field tool progression once a field step finishes so toddlers always see the next step ready
        let nextState = outcome.state;
        const fieldIdx = Math.floor(plotIndex / PLOTS_PER_FIELD);
        const fieldPlots = nextState.plots.filter(
          (p) => Math.floor(p.id / PLOTS_PER_FIELD) === fieldIdx
        );
        let nextTool = nextState.selectedTool;

        if (toolUsed === 'till') {
          if (nextState.tutorialActive && nextState.tutorialStep === 1) {
            nextTool = 'plant';
          } else if (
            !fieldPlots.some((p) => p.stage === 'fallow' || p.withered) &&
            fieldPlots.some((p) => p.stage === 'tilled')
          ) {
            nextTool = 'plant';
          }
        } else if (toolUsed === 'plant') {
          if (nextState.tutorialActive && nextState.tutorialStep === 2) {
            nextTool = 'water';
          } else if (
            !fieldPlots.some((p) => p.stage === 'tilled') &&
            fieldPlots.some(
              (p) =>
                p.stage === 'planted' &&
                !p.withered &&
                !p.wateredToday &&
                p.cropId &&
                p.growthDays < CROPS[p.cropId].growthDays
            )
          ) {
            nextTool = 'water';
          }
        } else if (toolUsed === 'water') {
          const anyDryInField = fieldPlots.some(
            (p) =>
              p.stage === 'planted' &&
              !p.withered &&
              !p.wateredToday &&
              p.cropId &&
              p.growthDays < CROPS[p.cropId].growthDays
          );
          if (!anyDryInField) {
            const anyNeedsCompostInField =
              nextState.compostBags > 0 &&
              fieldPlots.some(
                (p) =>
                  p.stage === 'planted' &&
                  !p.withered &&
                  !(p.composted && p.soilHealth >= 95) &&
                  p.cropId &&
                  p.growthDays < CROPS[p.cropId].growthDays
              );
            if (anyNeedsCompostInField) {
              nextTool = 'compost';
            } else if (fieldPlots.some((p) => p.stage === 'tilled')) {
              nextTool = 'plant';
            } else if (fieldPlots.some((p) => p.stage === 'fallow' || p.withered)) {
              nextTool = 'till';
            }
          }
        } else if (toolUsed === 'compost') {
          const anyNeedsCompostInField =
            nextState.compostBags > 0 &&
            fieldPlots.some(
              (p) =>
                (p.stage === 'tilled' ||
                  (p.stage === 'planted' &&
                    !p.withered &&
                    p.cropId &&
                    p.growthDays < CROPS[p.cropId].growthDays)) &&
                !(p.composted && p.soilHealth >= 95)
            );
          if (!anyNeedsCompostInField) {
            if (fieldPlots.some((p) => p.stage === 'tilled')) {
              nextTool = 'plant';
            } else if (fieldPlots.some((p) => p.stage === 'fallow' || p.withered)) {
              nextTool = 'till';
            }
          }
        } else if (toolUsed === 'harvest') {
          const anyRipeLeft = nextState.plots.some(
            (p) =>
              p.stage === 'planted' &&
              p.cropId &&
              !p.withered &&
              p.growthDays >= CROPS[p.cropId].growthDays
          );
          if (!anyRipeLeft) {
            if (fieldPlots.some((p) => p.stage === 'fallow' || p.withered)) {
              nextTool = 'till';
            } else if (fieldPlots.some((p) => p.stage === 'tilled')) {
              nextTool = 'plant';
            } else if (
              fieldPlots.some(
                (p) =>
                  p.stage === 'planted' &&
                  !p.withered &&
                  !p.wateredToday &&
                  p.cropId &&
                  p.growthDays < CROPS[p.cropId].growthDays
              )
            ) {
              nextTool = 'water';
            }
          }
        }

        if (nextTool !== nextState.selectedTool) {
          nextState = { ...nextState, selectedTool: nextTool };
        }
        clearAutoSwitchTimer();
        setFarm(nextState);
      } else if (toolOverride && toolOverride !== farm.selectedTool) {
        setFarm((prev) => (prev ? { ...prev, selectedTool: toolOverride } : prev));
      }
      if (outcome.effects.length > 0) {
        setEffectsQueue((prev) => [...prev, ...outcome.effects]);
      }
      if (outcome.sfx) {
        farmAudio.playSfx(outcome.sfx);
      }
      if (outcome.leveledUp) {
        showToast(`Farm Level ${outcome.state.level}! You are now a ${getRankTitle(outcome.state.level)}!`);
      } else if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, clearAutoSwitchTimer, showToast]
  );

  const handleUndoFieldAction = useCallback(() => {
    if (!farm || fieldUndoStack.length === 0) return;
    const entry = fieldUndoStack[fieldUndoStack.length - 1];
    setFieldUndoStack((prev) => prev.slice(0, -1));
    setFarm((prev) => {
      if (!prev) return prev;
      const nextXp = Math.max(0, prev.xp - entry.xpDelta);
      const nextLevel = getLevelFromXp(nextXp);
      return {
        ...prev,
        plots: entry.previousPlots.map((p) => ({ ...p })),
        coins: prev.coins + entry.coinDelta,
        compostBags: prev.compostBags + entry.compostDelta,
        xp: nextXp,
        level: nextLevel,
        stats: {
          ...prev.stats,
          totalSpent: Math.max(0, prev.stats.totalSpent - entry.spentDelta),
          cropsRotatedCount: Math.max(0, prev.stats.cropsRotatedCount - entry.rotatedDelta),
        },
        tutorialStep: prev.tutorialActive ? entry.previousTutorialStep : prev.tutorialStep,
      };
    });
    farmAudio.playSfx('click');
    showToast(`Undid ${entry.summary}.`);
  }, [farm, fieldUndoStack, showToast]);

  const handleAddNewField = useCallback(() => {
    if (!farm) return;
    farmAudio.unlockAndStartMusic(farm.season);
    const outcome = buyNewField(farm);
    if (outcome.state !== farm) {
      setFieldUndoStack([]);
      setFarm(outcome.state);
      window.setTimeout(() => {
        if (fieldsScrollRef.current) {
          fieldsScrollRef.current.scrollTo({
            top: fieldsScrollRef.current.scrollHeight,
            behavior: 'smooth',
          });
        }
      }, 80);
    }
    if (outcome.effects.length > 0) {
      setEffectsQueue((prev) => [...prev, ...outcome.effects]);
    }
    if (outcome.sfx) {
      farmAudio.playSfx(outcome.sfx);
    }
    if (outcome.leveledUp) {
      showToast(`Farm Level ${outcome.state.level}! ${outcome.message || ''}`);
    } else if (outcome.message) {
      showToast(outcome.message);
    }
  }, [farm, showToast]);

  const handlePlotClick = useCallback(
    (plotIndex: number) => {
      if (!farm) return;
      farmAudio.unlockAndStartMusic(farm.season);
      const clickedPlot = farm.plots[plotIndex];
      if (!clickedPlot) return;

      const isRipe =
        clickedPlot.stage === 'planted' &&
        Boolean(clickedPlot.cropId) &&
        !clickedPlot.withered &&
        clickedPlot.growthDays >= CROPS[clickedPlot.cropId!].growthDays;
      const isDryGrowing =
        clickedPlot.stage === 'planted' &&
        Boolean(clickedPlot.cropId) &&
        !clickedPlot.withered &&
        !isRipe &&
        !clickedPlot.wateredToday;

      const tractorTier = getMachineryTier(farm, 'tractor');
      const sprinklerTier = getMachineryTier(farm, 'sprinklers');
      const harvesterTier = getMachineryTier(farm, 'harvester');
      const targetField = Math.floor(plotIndex / PLOTS_PER_FIELD);
      const isPlotInScope = (p: PlotState, tier: number) =>
        tier >= 2
          ? Math.floor(p.id / PLOTS_PER_FIELD) === targetField
          : tier === 1
          ? p.row === clickedPlot.row
          : p.id === plotIndex;

      // Respect explicit tool selections (especially Row/Field machinery) when eligible plots exist in scope
      if (farm.selectedTool === 'compost') {
        executePlotAction(plotIndex, undefined, 'compost');
        return;
      }

      if (
        farm.selectedTool === 'till' &&
        (clickedPlot.stage === 'fallow' ||
          clickedPlot.withered ||
          (tractorTier >= 1 &&
            farm.plots.some((p) => isPlotInScope(p, tractorTier) && (p.stage === 'fallow' || p.withered))))
      ) {
        executePlotAction(plotIndex, undefined, 'till');
        return;
      }

      if (farm.selectedTool === 'plant' && tractorTier >= 1) {
        const tilledTarget =
          clickedPlot.stage === 'tilled'
            ? clickedPlot
            : farm.plots.find((p) => isPlotInScope(p, tractorTier) && p.stage === 'tilled');
        if (tilledTarget) {
          farmAudio.playSfx('click');
          setSeedPickerPlot(tilledTarget.id);
          return;
        }
      }

      if (
        farm.selectedTool === 'water' &&
        sprinklerTier >= 1 &&
        farm.plots.some(
          (p) => isPlotInScope(p, sprinklerTier) && p.stage === 'planted' && !p.withered && !p.wateredToday
        )
      ) {
        executePlotAction(plotIndex, undefined, 'water');
        return;
      }

      if (
        farm.selectedTool === 'harvest' &&
        harvesterTier >= 1 &&
        farm.plots.some(
          (p) =>
            isPlotInScope(p, harvesterTier) &&
            p.stage === 'planted' &&
            Boolean(p.cropId) &&
            !p.withered &&
            p.growthDays >= CROPS[p.cropId!].growthDays
        )
      ) {
        executePlotAction(plotIndex, undefined, 'harvest');
        return;
      }

      // Smart toddler-friendly one-tap farming: clicking any plot automatically performs its natural step!
      if (isRipe) {
        executePlotAction(plotIndex, undefined, 'harvest');
        return;
      }

      if (clickedPlot.stage === 'planted' && clickedPlot.withered) {
        executePlotAction(plotIndex, undefined, 'till');
        return;
      }

      if (clickedPlot.stage === 'fallow') {
        executePlotAction(plotIndex, undefined, 'till');
        return;
      }

      if (clickedPlot.stage === 'tilled') {
        farmAudio.playSfx('click');
        if (farm.selectedTool !== 'plant') {
          setFarm((prev) => (prev ? { ...prev, selectedTool: 'plant' } : prev));
        }
        setSeedPickerPlot(plotIndex);
        return;
      }

      if (isDryGrowing) {
        executePlotAction(plotIndex, undefined, 'water');
        return;
      }

      if (
        farm.compostBags > 0 &&
        clickedPlot.stage === 'planted' &&
        !clickedPlot.withered &&
        !isRipe &&
        !(clickedPlot.composted && clickedPlot.soilHealth >= 95)
      ) {
        executePlotAction(plotIndex, undefined, 'compost');
        return;
      }

      executePlotAction(plotIndex);
    },
    [farm, executePlotAction]
  );

  const handlePickSeedForPlot = useCallback(
    (cropId: CropId) => {
      if (!farm || seedPickerPlot === null) return;
      const plotIndex = seedPickerPlot;
      const crop = CROPS[cropId];
      if (farm.coins < crop.seedCost) {
        farmAudio.playSfx('click');
        showToast(`Need $${crop.seedCost} for ${crop.name} seeds. Sell goods at the Market or collect Eggs!`);
        return;
      }
      setSeedPickerPlot(null);
      if (getMachineryTier(farm, 'tractor') === 0) {
        farmAudio.playSfx('click');
        setFarm((prev) => (prev ? { ...prev, selectedCrop: cropId, selectedTool: 'plant' } : prev));
        setPendingPlantCrop(cropId);
        setPendingPlantPlot(plotIndex);
        return;
      }
      executePlotAction(plotIndex, cropId, 'plant');
    },
    [farm, seedPickerPlot, executePlotAction, showToast]
  );

  const handleCompleteDigAndPlant = useCallback(() => {
    if (pendingPlantPlot === null) return;
    const idx = pendingPlantPlot;
    const crop = pendingPlantCrop ?? undefined;
    setPendingPlantPlot(null);
    setPendingPlantCrop(null);
    executePlotAction(idx, crop, 'plant');
  }, [pendingPlantPlot, pendingPlantCrop, executePlotAction]);

  const handleAnimalAction = useCallback(
    (animalType: AnimalType, action: 'feed' | 'water' | 'brush' | 'collect' | 'buy' | 'sell') => {
      if (!farm) return;
      const outcome = performAnimalCare(farm, animalType, action);
      if (outcome.state !== farm) {
        setFarm(outcome.state);
      }
      if (outcome.effects.length > 0) {
        setEffectsQueue((prev) => [...prev, ...outcome.effects]);
      }
      if (outcome.leveledUp) {
        farmAudio.playSfx('levelUp');
        showToast(`Farm Level ${outcome.state.level}! Check Machinery & Barnyard for new unlocks!`);
      } else {
        if (action === 'sell') {
          farmAudio.playSfx('coin');
        } else if (action === 'feed' || action === 'brush' || action === 'buy') {
          const soundMap: Record<AnimalType, FarmSfxType> = {
            chickens: 'chicken',
            ducks: (farm.animals.ducks?.count ?? 0) > 1 ? 'duckFlock' : 'duck',
            cows: 'cow',
            goats: 'goat',
            sheep: 'sheep',
            horses: 'horse',
            bulls: 'bull',
            pigs: 'pig',
            sheepdog: 'dog',
            owls: 'owl',
          };
          farmAudio.playSfx(soundMap[animalType]);
        } else if (outcome.sfx) {
          farmAudio.playSfx(outcome.sfx);
        }
        if (outcome.message) {
          showToast(outcome.message);
        }
      }
    },
    [farm, showToast]
  );

  const applyHabitatOutcome = useCallback(
    (outcome: ReturnType<typeof milkCow>, fallbackSfx: FarmSfxType = 'coin') => {
      if (!farm) return;
      if (outcome.state !== farm) {
        setFarm(outcome.state);
      }
      if (outcome.effects.length > 0) {
        setEffectsQueue((prev) => [...prev, ...outcome.effects]);
      }
      farmAudio.playSfx(outcome.leveledUp ? 'levelUp' : outcome.sfx || fallbackSfx);
      if (outcome.leveledUp) {
        showToast(`Farm Level ${outcome.state.level}! ${outcome.message || ''}`);
      } else if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, showToast]
  );

  const handleCompleteMilkCow = useCallback(
    (cowIndex: number) => {
      if (!farm) return;
      applyHabitatOutcome(milkCow(farm, cowIndex), 'coin');
    },
    [farm, applyHabitatOutcome]
  );

  const handleCompleteMilkGoat = useCallback(
    (goatIndex: number) => {
      if (!farm) return;
      applyHabitatOutcome(milkGoat(farm, goatIndex), 'coin');
    },
    [farm, applyHabitatOutcome]
  );

  const handleCompleteShearSheep = useCallback(
    (sheepIndex: number) => {
      if (!farm) return;
      applyHabitatOutcome(shearSheep(farm, sheepIndex), 'harvest');
    },
    [farm, applyHabitatOutcome]
  );

  const handleCompleteGroomHorse = useCallback(
    (horseIndex: number) => {
      if (!farm) return;
      applyHabitatOutcome(groomHorse(farm, horseIndex), 'horse');
    },
    [farm, applyHabitatOutcome]
  );

  const handleCompletePigBristle = useCallback(
    (pigIndex: number) => {
      if (!farm) return;
      applyHabitatOutcome(groomPigBristles(farm, pigIndex), 'pig');
    },
    [farm, applyHabitatOutcome]
  );

  const handleCraftHorseBrush = useCallback(() => {
    if (!farm) return;
    applyHabitatOutcome(craftHorseBrush(farm), 'craft');
  }, [farm, applyHabitatOutcome]);

  const handleShovelHorseManure = useCallback(() => {
    if (!farm) return;
    applyHabitatOutcome(shovelHorseManure(farm), 'shovel');
  }, [farm, applyHabitatOutcome]);

  const handleMakeManureCompostSoil = useCallback(() => {
    if (!farm) return;
    applyHabitatOutcome(makeManureCompostSoil(farm), 'craft');
  }, [farm, applyHabitatOutcome]);

  const handleBuyCompost = useCallback(
    (quantity: 1 | 3 = 1) => {
      if (!farm) return;
      applyHabitatOutcome(buyCompostBags(farm, quantity), 'coin');
    },
    [farm, applyHabitatOutcome]
  );

  const handleBuyHorseBrush = useCallback(() => {
    if (!farm) return;
    applyHabitatOutcome(buyHorseBrush(farm), 'coin');
  }, [farm, applyHabitatOutcome]);

  const handleBuyScarecrow = useCallback(() => {
    if (!farm) return;
    applyHabitatOutcome(buyScarecrow(farm), 'coin');
  }, [farm, applyHabitatOutcome]);

  const handleCompleteSheepdogPlay = useCallback(
    (dogIndex: number) => {
      if (!farm) return;
      applyHabitatOutcome(playWithSheepdog(farm, dogIndex), 'dog');
    },
    [farm, applyHabitatOutcome]
  );

  const handleCollectDuckEgg = useCallback(
    (duckIndex: number) => {
      if (!farm) return;
      applyHabitatOutcome(collectDuckEgg(farm, duckIndex), 'duck');
    },
    [farm, applyHabitatOutcome]
  );

  const handlePatrolWithOwl = useCallback(
    (owlIndex: number) => {
      if (!farm) return;
      applyHabitatOutcome(patrolWithOwl(farm, owlIndex), 'owl');
    },
    [farm, applyHabitatOutcome]
  );

  const handleGrabHenHouseEggs = useCallback(
    (count: number, henIndex?: number) => {
      if (!farm) return;
      const outcome = collectHenHouseEggs(farm, count, henIndex);
      if (outcome.state !== farm) {
        setFarm(outcome.state);
      }
      if (outcome.effects.length > 0) {
        setEffectsQueue((prev) => [...prev, ...outcome.effects]);
      }
      if (outcome.leveledUp) {
        farmAudio.playSfx('levelUp');
        showToast(`Farm Level ${outcome.state.level}! ${outcome.message || ''}`);
      } else if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, showToast]
  );

  const handleCareIndividualHen = useCallback(
    (henIndex: number, action: 'feed' | 'water' | 'brush') => {
      if (!farm) return;
      const outcome = careForIndividualHen(farm, henIndex, action);
      if (outcome.state !== farm) {
        setFarm(outcome.state);
      }
      if (outcome.effects.length > 0) {
        setEffectsQueue((prev) => [...prev, ...outcome.effects]);
      }
      if (outcome.sfx) {
        farmAudio.playSfx(outcome.sfx);
      }
      if (outcome.leveledUp) {
        farmAudio.playSfx('levelUp');
        showToast(`Farm Level ${outcome.state.level}! ${outcome.message || ''}`);
      } else if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, showToast]
  );

  const handleCareIndividualAnimal = useCallback(
    (animalType: AnimalType, animalIndex: number, action: 'feed' | 'water' | 'brush') => {
      if (!farm) return;
      applyHabitatOutcome(careForIndividualAnimal(farm, animalType, animalIndex, action), 'click');
    },
    [farm, applyHabitatOutcome]
  );

  const handleAutoCarePen = useCallback(
    (animalType: AnimalType) => {
      if (!farm) return;
      applyHabitatOutcome(runPenAutoCare(farm, animalType, Date.now()), 'click');
    },
    [farm, applyHabitatOutcome]
  );

  const handleAutoCareAllBarnyard = useCallback(() => {
    if (!farm) return;
    applyHabitatOutcome(runWholeBarnyardAutoCare(farm, Date.now()), 'coin');
  }, [farm, applyHabitatOutcome]);

  const handleHireOrUpgradeAssistant = useCallback(
    (name: string, avatar: CustomFarmerAvatar) => {
      if (!farm) return;
      const outcome = hireOrUpgradeFarmAssistant(farm, name, avatar);
      if (outcome.state !== farm) {
        setFarm(outcome.state);
        flushFarmSave(outcome.state);
      }
      farmAudio.playSfx(outcome.sfx || 'click');
      if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, flushFarmSave, showToast]
  );

  const openFarmCrewModal = useCallback((initialTab: 'assistant' | 'workers' = 'assistant') => {
    farmAudio.playSfx('click');
    setCrewInitialTab(initialTab);
    setActiveModal('barnAssistant');
  }, []);

  const handleSaveAssistantLook = useCallback(
    (name: string, avatar: CustomFarmerAvatar) => {
      if (!farm) return;
      const outcome = updateFarmAssistantProfile(farm, name, avatar);
      setFarm(outcome.state);
      flushFarmSave(outcome.state);
      farmAudio.playSfx('click');
      if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, flushFarmSave, showToast]
  );

  const handleSaveWorkerProfile = useCallback(
    (workerId: FarmWorkerId, name: string, avatar: CustomFarmerAvatar, slotIndex: number = 0) => {
      if (!farm) return;
      const outcome = updateFarmWorkerProfile(farm, workerId, name, avatar, slotIndex);
      setFarm(outcome.state);
      flushFarmSave(outcome.state);
      farmAudio.playSfx('click');
      if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, flushFarmSave, showToast]
  );

  const handleHireFarmWorker = useCallback(
    (
      workerId: FarmWorkerId,
      customProfile?: { name?: string; avatar?: CustomFarmerAvatar },
      slotIndex?: number
    ) => {
      if (!farm) return;
      const outcome = hireFarmWorker(farm, workerId, customProfile, slotIndex);
      if (outcome.state !== farm) {
        setFarm(outcome.state);
        flushFarmSave(outcome.state);
      }
      farmAudio.playSfx(outcome.sfx || 'click');
      if (outcome.leveledUp) {
        farmAudio.playSfx('levelUp');
        showToast(`Farm Level ${outcome.state.level}! ${outcome.message || ''}`);
      } else if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, flushFarmSave, showToast]
  );

  const handleRunFarmWorker = useCallback(
    (workerId: FarmWorkerId) => {
      if (!farm) return;
      const now = Date.now();
      const outcome =
        workerId === 'field_hand'
          ? runFieldHandHarvestAll(farm)
          : workerId === 'irrigation_tech'
          ? runIrrigationTechWaterAll(farm)
          : workerId === 'equipment_operator'
          ? runEquipmentOperatorTillAll(farm)
          : workerId === 'shearer_farrier'
          ? runShearerFarrierPrep(farm, now)
          : workerId === 'farm_vet'
          ? runFarmVetCareAll(farm)
          : runMarketHelperDeliverAnimalGoods(farm);

      if (outcome.state !== farm) {
        setFarm(outcome.state);
        flushFarmSave(outcome.state);
      }
      if (outcome.effects.length > 0) {
        setEffectsQueue((prev) => [...prev, ...outcome.effects]);
      }
      farmAudio.playSfx(outcome.sfx || 'click');
      if (outcome.leveledUp) {
        farmAudio.playSfx('levelUp');
        showToast(`Farm Level ${outcome.state.level}! ${outcome.message || ''}`);
      } else if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, flushFarmSave, showToast]
  );

  const handleBreedAnimal = useCallback(
    (animalType: AnimalType) => {
      if (!farm) return;
      const outcome = breedAnimal(farm, animalType);
      if (outcome.state !== farm) {
        setFarm(outcome.state);
      }
      if (outcome.effects.length > 0) {
        setEffectsQueue((prev) => [...prev, ...outcome.effects]);
      }
      if (outcome.leveledUp) {
        farmAudio.playSfx('levelUp');
        showToast(`Farm Level ${outcome.state.level}! ${outcome.message || ''}`);
      } else if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, showToast]
  );

  const handleUpgradePen = useCallback(
    (animalType: AnimalType) => {
      if (!farm) return;
      applyHabitatOutcome(upgradeAnimalPen(farm, animalType), 'levelUp');
    },
    [farm, applyHabitatOutcome]
  );

  const handleCareForBaby = useCallback(
    (animalType: AnimalType, babyId: string, action: 'pet' | 'feed') => {
      if (!farm) return;
      const outcome = careForBabyAnimal(farm, animalType, babyId, action);
      if (outcome.state !== farm) {
        setFarm(outcome.state);
      }
      if (outcome.effects.length > 0) {
        setEffectsQueue((prev) => [...prev, ...outcome.effects]);
      }
      if (outcome.leveledUp) {
        farmAudio.playSfx('levelUp');
        showToast(`Farm Level ${outcome.state.level}! ${outcome.message || ''}`);
      } else if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, showToast]
  );

  const handleOpenHabitat = useCallback(
    (animal: AnimalType, initialIndex?: number) => {
      const soundMap: Record<AnimalType, FarmSfxType> = {
        chickens: 'chicken',
        ducks: (farm?.animals.ducks?.count ?? 0) > 1 ? 'duckFlock' : 'duck',
        cows: (farm?.animals.cows.count ?? 0) > 1 ? 'cowHerd' : 'cow',
        goats: 'goat',
        sheep: 'sheep',
        horses: 'horse',
        bulls: 'bull',
        pigs: 'pig',
        sheepdog: 'dog',
        owls: 'owl',
      };
      farmAudio.playSfx(soundMap[animal]);
      setOpenHabitat(animal);
      setHabitatAnimalIndex(initialIndex ?? null);
    },
    [farm?.animals.cows.count, farm?.animals.ducks?.count]
  );

  const handleSellProduct = useCallback(
    (productId: ProductId, quantity: number) => {
      if (!farm) return;
      const outcome = sellProduct(farm, productId, quantity);
      if (outcome.state !== farm) {
        setFarm(outcome.state);
      }
      if (outcome.saleLesson) {
        setLastSaleLesson(outcome.saleLesson);
      }
      farmAudio.playSfx(outcome.leveledUp ? 'levelUp' : 'coin');
      if (outcome.leveledUp) {
        showToast(`Farm Level ${outcome.state.level}! ${outcome.message || ''}`);
      } else if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, showToast]
  );

  const handleBuyMachinery = useCallback(
    (machineId: MachineryId) => {
      if (!farm) return;
      const outcome = buyMachinery(farm, machineId);
      if (outcome.state !== farm) {
        setFarm(outcome.state);
      }
      farmAudio.playSfx(outcome.sfx || 'click');
      if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, showToast]
  );

  const handleOpenRodeo = useCallback((horseIndex?: number) => {
    setOpenHabitat(null);
    setHabitatAnimalIndex(null);
    setOpenCareHut(false);
    setRodeoInitialHorseIndex(typeof horseIndex === 'number' ? horseIndex : null);
    setActiveModal('rodeo');
  }, []);

  const handleFinishRodeoRun = useCallback(
    (eventId: RodeoEventId, horseIndex: number, score: number): RodeoRunOutcome | null => {
      if (!farm) return null;
      const outcome = recordRodeoRun(farm, eventId, horseIndex, score);
      setFarm(outcome.state);
      flushFarmSave(outcome.state);
      if (outcome.leveledUp) {
        farmAudio.playSfx('levelUp');
      } else if (outcome.newlyEarnedBuckles.length > 0) {
        farmAudio.playSfx('ribbon');
      } else if (outcome.totalCoins > 0) {
        farmAudio.playSfx('coin');
      }
      if (outcome.newlyEarnedBuckles.length > 0) {
        showToast(
          `Rodeo Buckle Won: ${outcome.newlyEarnedBuckles.map((b) => b.title).join(', ')}!`
        );
      }
      return outcome;
    },
    [farm, flushFarmSave, showToast]
  );

  const handleCraftWoolItem = useCallback(
    (recipeId: CraftedWoolProductId) => {
      if (!farm) return;
      const outcome = craftWoolRecipe(farm, recipeId);
      if (outcome.state !== farm) {
        setFarm(outcome.state);
        flushFarmSave(outcome.state);
      }
      if (outcome.effects.length > 0) {
        setEffectsQueue((prev) => [...prev, ...outcome.effects]);
      }
      farmAudio.playSfx(outcome.leveledUp ? 'levelUp' : outcome.sfx || 'craft');
      if (outcome.leveledUp) {
        showToast(`Farm Level ${outcome.state.level}! ${outcome.message || ''}`);
      } else if (outcome.message) {
        showToast(outcome.message);
      }
    },
    [farm, flushFarmSave, showToast]
  );

  const handleOpenBullRiding = useCallback((bullIndex?: number) => {
    setOpenHabitat(null);
    setHabitatAnimalIndex(null);
    setOpenCareHut(false);
    setBullRidingInitialIndex(typeof bullIndex === 'number' ? bullIndex : 0);
    setActiveModal('bullRiding');
  }, []);

  const handleFinishBullRideRun = useCallback(
    (params: {
      bullIndex: number;
      difficulty: BullRideDifficulty;
      survivedSeconds: number;
      accuracyPct: number;
      score: number;
      completed8Sec: boolean;
    }): BullRideOutcome => {
      const current = farmRef.current ?? farm!;
      const outcome = recordBullRideRun(current, params);
      setFarm(outcome.state);
      flushFarmSave(outcome.state);
      if (outcome.leveledUp) {
        farmAudio.playSfx('levelUp');
      } else if (outcome.newlyEarnedBuckles.length > 0) {
        farmAudio.playSfx('ribbon');
      } else if (outcome.totalCoins > 0) {
        farmAudio.playSfx('coin');
      }
      if (outcome.newlyEarnedBuckles.length > 0) {
        showToast(
          `Bull Riding Buckle Won: ${outcome.newlyEarnedBuckles.map((b) => b.title).join(', ')}!`
        );
      }
      return outcome;
    },
    [farm, flushFarmSave, showToast]
  );

  const handleTreatAnimalInHut = useCallback(
    (animalType: AnimalType, animalIndex: number, treatment: CareHutTreatment) => {
      if (!farm) return;
      applyHabitatOutcome(careForIllAnimalInHut(farm, animalType, animalIndex, treatment), 'heal');
    },
    [farm, applyHabitatOutcome]
  );

  const handleEnterCountyFair = useCallback(() => {
    if (!farm) return;
    applyHabitatOutcome(enterCountyFairJudging(farm), 'ribbon');
  }, [farm, applyHabitatOutcome]);

  const handleClaimFairRibbon = useCallback(
    (ribbonId: string) => {
      if (!farm) return;
      applyHabitatOutcome(claimFairRibbon(farm, ribbonId), 'ribbon');
    },
    [farm, applyHabitatOutcome]
  );

  const handleEnterSeasonalContest = useCallback(
    (productId: ProductId | 'sunbeam_sample'): SeasonalFairEntry | undefined => {
      if (!farm) return undefined;
      const outcome = enterSeasonalFairContest(farm, productId);
      applyHabitatOutcome(outcome, 'ribbon');
      return outcome.entry;
    },
    [farm, applyHabitatOutcome]
  );

  const handleLeaveCoFarmerGiftBox = useCallback(
    async (
      targetShowcase: CoFarmerFarmShowcase,
      giftType: CoFarmerGiftType
    ): Promise<{ ok: boolean; message: string }> => {
      if (!authUser || !authUser.emailVerified || !farm) {
        return {
          ok: false,
          message: 'Open your farm profile while signed into Google to leave a gift box!',
        };
      }
      const res = await sendCoFarmerGiftBox(
        authUser,
        farm,
        {
          farmKey: targetShowcase.farmKey,
          ownerId: targetShowcase.ownerId,
          farmerName: targetShowcase.farmerName,
        },
        giftType
      );
      showToast(res.message);
      return res;
    },
    [authUser, farm, showToast]
  );

  const handleOpenPorchGiftBox = useCallback(
    async (gift: CoFarmerGiftRecord) => {
      if (!farm || claimingGiftIdsRef.current.has(gift.giftId)) return;
      claimingGiftIdsRef.current.add(gift.giftId);
      try {
        await claimCoFarmerGiftBox(gift.giftId);
        const outcome = applyCoFarmerGiftReward(farm, gift.giftType, gift.fromFarmerName);
        setFarm(outcome.state);
        flushFarmSave(outcome.state);
        farmAudio.playSfx(outcome.leveledUp ? 'levelUp' : 'ribbon');
        if (outcome.message) {
          showToast(outcome.message);
        }
      } catch (err) {
        console.error('Failed to unwrap porch gift box:', err);
        showToast('Could not open gift box right now. Try again in a moment!');
      } finally {
        claimingGiftIdsRef.current.delete(gift.giftId);
      }
    },
    [farm, flushFarmSave, showToast]
  );

  const handleClaimDailyTodo = useCallback(
    (todoId: string, rewardCoins: number, rewardXp: number) => {
      if (!farm) return;
      applyHabitatOutcome(claimDailyTodoReward(farm, todoId, rewardCoins, rewardXp), 'coin');
    },
    [farm, applyHabitatOutcome]
  );

  const handleClaimPhaseBonus = useCallback(
    (phase: FarmDayPhase) => {
      if (!farm) return;
      applyHabitatOutcome(claimPhaseBonus(farm, phase), 'ribbon');
    },
    [farm, applyHabitatOutcome]
  );

  const handleClaimDailyStar = useCallback(() => {
    if (!farm) return;
    applyHabitatOutcome(claimDailyStarAward(farm), 'ribbon');
  }, [farm, applyHabitatOutcome]);

  const handleDailyGuideAction = useCallback(
    (action: DailyGuideAction) => {
      if (action.type === 'fieldTool') {
        const targetTool = action.tool ?? 'water';
        setOpenHabitat(null);
        setHabitatAnimalIndex(null);
        setOpenCareHut(false);
        setActiveModal('none');
        handleSelectTool(targetTool);
        window.setTimeout(() => {
          fieldsScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
        }, 60);
        const hasTractorMachine = farm ? getMachineryTier(farm, 'tractor') >= 1 : false;
        const toolHint: Record<ToolId, string> = {
          till: 'Tap green grass plots to loosen soft brown soil!',
          plant: hasTractorMachine
            ? 'Tap a brown tilled plot to pick a seed to plant!'
            : 'Tap a brown tilled plot to pick a seed, dig holes, drop seeds, and cover the soil!',
          water: 'Tap your growing crop plots to give them fresh water!',
          compost: 'Tap any crop plot to enrich the soil with compost!',
          harvest: 'Tap glowing ripe crops to harvest them into your Barn!',
        };
        showToast(toolHint[targetTool]);
      } else if (action.type === 'openHabitat' && action.habitat) {
        setOpenCareHut(false);
        setActiveModal('none');
        setActiveTab('animals');
        handleOpenHabitat(action.habitat);
      } else if (action.type === 'openCareHut') {
        setActiveModal('none');
        setOpenHabitat(null);
        setHabitatAnimalIndex(null);
        setOpenCareHut(true);
      } else if (action.type === 'openFair') {
        setOpenHabitat(null);
        setHabitatAnimalIndex(null);
        setOpenCareHut(false);
        setActiveModal('none');
        setMarketHighlightProduct(null);
        setMarketInitialSubTab('fair');
        setActiveTab('market');
      } else if (action.type === 'openMarket') {
        setOpenHabitat(null);
        setHabitatAnimalIndex(null);
        setOpenCareHut(false);
        setActiveModal('none');
        handleOpenMarketWithProduct(action.productId);
      } else if (action.type === 'openRodeo') {
        handleOpenRodeo();
      } else if (action.type === 'openFriends') {
        setOpenHabitat(null);
        setHabitatAnimalIndex(null);
        setOpenCareHut(false);
        setActiveModal('none');
        setActiveTab('friends');
      } else if (action.type === 'nightTuckIn' && farm) {
        applyHabitatOutcome(performNightBarnTuckIn(farm), 'heal');
      } else if (action.type === 'nightFieldCheck' && farm) {
        applyHabitatOutcome(performNightFieldCheck(farm), 'water');
      } else if (action.type === 'nightForecastCheck' && farm) {
        applyHabitatOutcome(performNightForecastCheck(farm), 'coin');
      }
    },
    [
      farm,
      applyHabitatOutcome,
      handleSelectTool,
      handleOpenHabitat,
      handleOpenMarketWithProduct,
      handleOpenRodeo,
      showToast,
    ]
  );

  // Live 1-second clock + tab visibility sync for the 4-hour real-time farm day cycle
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const tick = () => setNowMs(Date.now());
    const intervalId = window.setInterval(tick, 1000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        tick();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [screen]);

  // Automatically start the next farm morning once 4 real-time hours have passed & keep season synced to calendar
  useEffect(() => {
    if (screen !== 'PLAYING' || !farm) return;
    if (nowMs - farm.dayStartedAt >= FARM_DAY_DURATION_MS) {
      const synced = syncElapsedFarmDay(farm, nowMs);
      if (synced.advanced) {
        setFieldUndoStack([]);
        setFarm(synced.state);
        setLastSaleLesson(null);
        setOpenHabitat(null);
        setHabitatAnimalIndex(null);
        setSeedPickerPlot(null);
        farmAudio.playSfx('day');
        setActiveModal('dayReport');
      }
      return;
    }
    const realSeason = getCurrentRealWorldSeason(new Date(nowMs));
    if (farm.season !== realSeason) {
      setFarm((prev) => (prev ? syncSeasonToRealWorld(prev, nowMs) : prev));
    }
  }, [screen, farm, nowMs]);

  const handleAddCoFarmerByCode = useCallback(
    async (rawCode: string): Promise<{ ok: boolean; message: string }> => {
      if (!authUser || !authUser.emailVerified) {
        return { ok: false, message: 'Please sign in with Google first to connect Co-Farmers.' };
      }
      const activeFarm = farmRef.current;
      if (!activeFarm) {
        return { ok: false, message: 'Create or open a farm profile first to connect Co-Farmers.' };
      }
      const res = await addCoFarmerByCode(authUser, activeFarm, rawCode);
      if (res.ok) {
        farmAudio.playSfx('coin');
        showToast(res.message);
      }
      return res;
    },
    [authUser, showToast]
  );

  const handleRemoveCoFarmer = useCallback(
    async (link: CoFarmerLinkRecord, name: string) => {
      if (!authUser || !authUser.emailVerified) return;
      await removeCoFarmerLink(authUser, link, allUserCoFarmerLinks);
      farmAudio.playSfx('click');
      showToast(`Removed ${name} from your Co-Farmers.`);
    },
    [authUser, allUserCoFarmerLinks, showToast]
  );

  const handleVisitCoFarmerFarm = useCallback((farmKey: string) => {
    farmAudio.playSfx('click');
    setVisitingCoFarmerKey(farmKey);
  }, []);

  const handleSendCoFarmerTrade = useCallback(
    async (payload: TradeDraftPayload): Promise<{ ok: boolean; message: string }> => {
      if (!authUser || !authUser.emailVerified) {
        return { ok: false, message: 'Sign in with Google to trade with Co-Farmers.' };
      }
      const activeFarm = farmRef.current;
      if (!activeFarm) {
        return { ok: false, message: 'Open a farm profile first to send a trade.' };
      }

      if (payload.offerKind === 'coins') {
        if (activeFarm.coins < payload.offerQty) {
          return { ok: false, message: 'Not enough coins in your wallet for that offer.' };
        }
      } else if (payload.offerItemId === 'none' || (activeFarm.barn[payload.offerItemId] || 0) < payload.offerQty) {
        return { ok: false, message: 'Not enough of that item in your Barn for that offer.' };
      }

      try {
        await createCoFarmerTradeOffer(authUser, activeFarm, payload);
        const nextBarn = { ...activeFarm.barn };
        let nextCoins = activeFarm.coins;
        if (payload.offerKind === 'coins') {
          nextCoins = Math.max(0, nextCoins - payload.offerQty);
        } else if (payload.offerItemId !== 'none') {
          nextBarn[payload.offerItemId] = Math.max(0, (nextBarn[payload.offerItemId] || 0) - payload.offerQty);
        }
        const updated: FarmState = {
          ...activeFarm,
          coins: nextCoins,
          barn: nextBarn,
        };
        setFarm(updated);
        flushFarmSave(updated);
        farmAudio.playSfx('coin');
        const msg =
          payload.requestKind === 'gift'
            ? `Sent a gift to ${payload.toFarmerName}!`
            : `Sent trade offer to ${payload.toFarmerName}!`;
        showToast(msg);
        return { ok: true, message: msg };
      } catch (err) {
        console.error('Send trade failed:', err);
        return { ok: false, message: 'Could not send trade right now. Please try again.' };
      }
    },
    [authUser, flushFarmSave, showToast]
  );

  const handleAcceptCoFarmerTrade = useCallback(
    async (trade: CoFarmerTradeRecord) => {
      const activeFarm = farmRef.current;
      if (!activeFarm || busyTradeIdsRef.current.has(trade.tradeId)) return;

      if (trade.requestKind === 'coins' && activeFarm.coins < trade.requestQty) {
        showToast('Not enough coins to accept this trade.');
        return;
      }
      if (
        trade.requestKind === 'item' &&
        (trade.requestItemId === 'none' || (activeFarm.barn[trade.requestItemId] || 0) < trade.requestQty)
      ) {
        showToast('Not enough items in your Barn to accept this trade.');
        return;
      }

      busyTradeIdsRef.current.add(trade.tradeId);
      try {
        await acceptCoFarmerTrade(trade.tradeId);

        const nextBarn = { ...activeFarm.barn };
        let nextCoins = activeFarm.coins;

        // Deduct what receiver gives
        if (trade.requestKind === 'coins') {
          nextCoins = Math.max(0, nextCoins - trade.requestQty);
        } else if (trade.requestKind === 'item' && trade.requestItemId !== 'none') {
          nextBarn[trade.requestItemId] = Math.max(0, (nextBarn[trade.requestItemId] || 0) - trade.requestQty);
        }

        // Credit what receiver receives
        if (trade.offerKind === 'coins') {
          nextCoins += trade.offerQty;
        } else if (trade.offerKind === 'item' && trade.offerItemId !== 'none') {
          nextBarn[trade.offerItemId] = (nextBarn[trade.offerItemId] || 0) + trade.offerQty;
        }

        const updated: FarmState = {
          ...activeFarm,
          coins: nextCoins,
          barn: nextBarn,
        };
        setFarm(updated);
        flushFarmSave(updated);
        farmAudio.playSfx('coin');
        showToast(`Trade completed with ${trade.fromFarmerName}!`);
      } catch (err) {
        console.error('Accept trade failed:', err);
        showToast('That trade is no longer available.');
      } finally {
        busyTradeIdsRef.current.delete(trade.tradeId);
      }
    },
    [flushFarmSave, showToast]
  );

  const handleDeclineCoFarmerTrade = useCallback(
    async (trade: CoFarmerTradeRecord) => {
      if (busyTradeIdsRef.current.has(trade.tradeId)) return;
      busyTradeIdsRef.current.add(trade.tradeId);
      try {
        await declineCoFarmerTrade(trade.tradeId);
        farmAudio.playSfx('click');
        showToast(`Declined trade offer from ${trade.fromFarmerName}.`);
      } catch (err) {
        console.error('Decline trade failed:', err);
        showToast('Could not decline that trade right now.');
      } finally {
        busyTradeIdsRef.current.delete(trade.tradeId);
      }
    },
    [showToast]
  );

  const handleCancelCoFarmerTrade = useCallback(
    async (trade: CoFarmerTradeRecord) => {
      const activeFarm = farmRef.current;
      if (!activeFarm || busyTradeIdsRef.current.has(trade.tradeId)) return;
      busyTradeIdsRef.current.add(trade.tradeId);
      try {
        await cancelCoFarmerTrade(trade.tradeId);
        const nextBarn = { ...activeFarm.barn };
        let nextCoins = activeFarm.coins;
        if (trade.offerKind === 'coins') {
          nextCoins += trade.offerQty;
        } else if (trade.offerKind === 'item' && trade.offerItemId !== 'none') {
          nextBarn[trade.offerItemId] = (nextBarn[trade.offerItemId] || 0) + trade.offerQty;
        }
        const updated: FarmState = {
          ...activeFarm,
          coins: nextCoins,
          barn: nextBarn,
        };
        setFarm(updated);
        flushFarmSave(updated);
        farmAudio.playSfx('click');
        showToast('Trade offer cancelled and your items were refunded.');
      } catch (err) {
        console.error('Cancel trade failed:', err);
        showToast('Could not cancel — your Co-Farmer may have just responded.');
      } finally {
        busyTradeIdsRef.current.delete(trade.tradeId);
      }
    },
    [flushFarmSave, showToast]
  );

  // Intercept phone hardware/gesture Back button so pressing Back navigates inside the app instead of exiting
  useEffect(() => {
    const pushGuard = () => {
      try {
        window.history.pushState({ evsGuard: true }, '');
      } catch {
        // Ignore history restrictions in sandboxed environments
      }
    };

    try {
      window.history.replaceState({ ...(window.history.state || {}), evsRoot: true }, '');
      window.history.pushState({ evsGuard: true }, '');
    } catch {
      // Ignore history restrictions
    }

    const onPopState = () => {
      const nav = navStateRef.current;

      if (nav.visitingCoFarmerKey !== null) {
        farmAudio.playSfx('click');
        setVisitingCoFarmerKey(null);
        pushGuard();
        return;
      }

      if (nav.screen === 'TITLE') {
        if (nav.activeModal !== 'none') {
          farmAudio.playSfx('click');
          setActiveModal('none');
          pushGuard();
          return;
        }
        if (nav.showCreateProfile) {
          farmAudio.playSfx('click');
          setShowCreateProfile(false);
          pushGuard();
          return;
        }

        // Double-back exit guard on the clean Title Screen so accidental taps don't leave the app
        const now = Date.now();
        if (now - lastExitBackAtRef.current < 2600) {
          return;
        }
        lastExitBackAtRef.current = now;
        pushGuard();
        showToast("Press Back again to exit Ev's Meadowfarm.");
        return;
      }

      // Playing screen: step back one in-app layer at a time
      farmAudio.playSfx('click');
      if (nav.seedPickerPlot !== null) {
        setSeedPickerPlot(null);
        pushGuard();
        return;
      }
      if (nav.pendingPlantPlot !== null) {
        setPendingPlantPlot(null);
        setPendingPlantCrop(null);
        pushGuard();
        return;
      }
      if (nav.showToolLesson) {
        setShowToolLesson(false);
        pushGuard();
        return;
      }
      if (nav.openCareHut) {
        setOpenCareHut(false);
        pushGuard();
        return;
      }
      if (nav.openHabitat !== null) {
        setOpenHabitat(null);
        setHabitatAnimalIndex(null);
        pushGuard();
        return;
      }
      if (nav.activeModal !== 'none') {
        setActiveModal('none');
        pushGuard();
        return;
      }
      if (tabHistoryRef.current.length > 0) {
        const prevTab = tabHistoryRef.current.pop()!;
        setActiveTab(prevTab);
        pushGuard();
        return;
      }
      if (nav.activeTab !== 'fields') {
        setActiveTab('fields');
        pushGuard();
        return;
      }

      // From main Fields screen, cleanly save and return to Title Screen
      flushFarmSave(farmRef.current);
      refreshProfiles();
      setFieldUndoStack([]);
      setScreen('TITLE');
      pushGuard();
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [flushFarmSave, refreshProfiles, showToast]);

  // Keyboard shortcuts during active play
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (
          activeTab === 'fields' &&
          activeModal === 'none' &&
          seedPickerPlot === null &&
          pendingPlantPlot === null &&
          openHabitat === null &&
          !openCareHut
        ) {
          e.preventDefault();
          handleUndoFieldAction();
          return;
        }
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        if (visitingCoFarmerKey !== null) {
          setVisitingCoFarmerKey(null);
          return;
        }
        if (seedPickerPlot !== null) {
          setSeedPickerPlot(null);
          return;
        }
        if (openCareHut) {
          setOpenCareHut(false);
          return;
        }
        if (openHabitat !== null) {
          setOpenHabitat(null);
          setHabitatAnimalIndex(null);
          return;
        }
        if (pendingPlantPlot !== null) {
          setPendingPlantPlot(null);
          setPendingPlantCrop(null);
          return;
        }
        if (showToolLesson) {
          setShowToolLesson(false);
          return;
        }
        setActiveModal((prev) => (prev === 'none' ? 'pause' : 'none'));
        return;
      }
      if (
        visitingCoFarmerKey !== null ||
        activeModal !== 'none' ||
        seedPickerPlot !== null ||
        pendingPlantPlot !== null ||
        openHabitat !== null ||
        openCareHut ||
        showToolLesson
      )
        return;
      if (e.key === '1') handleSelectTool('till');
      else if (e.key === '2') handleSelectTool('plant');
      else if (e.key === '3') handleSelectTool('water');
      else if (e.key === '4') handleSelectTool('compost');
      else if (e.key === '5') handleSelectTool('harvest');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    activeTab,
    activeModal,
    seedPickerPlot,
    pendingPlantPlot,
    openHabitat,
    openCareHut,
    showToolLesson,
    visitingCoFarmerKey,
    handleSelectTool,
    handleUndoFieldAction,
  ]);

  const seasonCrops = useMemo(
    () =>
      farm
        ? CROP_LIST.filter((c) => canCropGrowInSeason(c.id, farm.season, farm.machinery.greenhouse))
        : [],
    [farm]
  );

  const animalsNeedingCare = useMemo(() => {
    if (!farm) return 0;
    return Object.values(farm.animals).filter((p) => {
      if (!p.unlocked || p.count <= 0) return false;
      const needsIndividual =
        (p.type === 'ducks' && getUncollectedDuckIndices(p).length > 0) ||
        (p.type === 'owls' && getUnpatrolledOwlIndices(p).length > 0) ||
        (p.type === 'cows' && getUnmilkedCowIndices(p).length > 0) ||
        (p.type === 'goats' && getUnmilkedGoatIndices(p).length > 0) ||
        (p.type === 'sheep' && getUnshornSheepIndices(p).length > 0) ||
        (p.type === 'pigs' && getUnbristledPigIndices(p).length > 0) ||
        (p.type === 'sheepdog' && getUnplayedSheepdogIndices(p).length > 0) ||
        (p.type === 'horses' &&
          (getUngroomedHorseIndices(p).length > 0 || (p.manurePilesToday ?? 0) > 0));
      return !p.fedToday || !p.wateredToday || p.readyProduce > 0 || needsIndividual;
    }).length;
  }, [farm]);

  const readyToHarvestCount = useMemo(() => {
    if (!farm) return 0;
    return farm.plots.filter(
      (p) => p.stage === 'planted' && p.cropId && !p.withered && p.growthDays >= CROPS[p.cropId].growthDays
    ).length;
  }, [farm]);

  const unwateredCropsCount = useMemo(() => {
    if (!farm) return 0;
    return farm.plots.filter(
      (p) =>
        p.stage === 'planted' &&
        p.cropId &&
        !p.withered &&
        !p.wateredToday &&
        p.growthDays < CROPS[p.cropId].growthDays
    ).length;
  }, [farm]);

  const barnItemsCount = useMemo(() => {
    if (!farm) return 0;
    return Object.values(farm.barn).reduce((sum, count) => sum + (count || 0), 0);
  }, [farm]);

  const illAnimalsCount = useMemo(() => (farm ? getAllIllAnimals(farm).length : 0), [farm]);
  const claimableFairRibbons = useMemo(
    () => (farm ? getClaimableFairRibbonCount(farm) : 0),
    [farm]
  );

  const nextDayClock = useMemo(() => {
    if (!farm) return null;
    return formatTimeUntilNextDay(farm.dayStartedAt, nowMs);
  }, [farm, nowMs]);

  const dayPhaseInfo = useMemo(() => {
    if (!farm) return null;
    return getFarmDayPhase(farm.dayStartedAt, nowMs);
  }, [farm, nowMs]);

  const dailyFlow = useMemo(
    () => (farm ? getDailyFlowSummary(farm, nowMs, breakIdeaOffset) : null),
    [farm, nowMs, breakIdeaOffset]
  );

  const currentAreaKey = useMemo(() => {
    if (openCareHut) return 'careHut';
    if (openHabitat) return `habitat:${openHabitat}`;
    if (activeModal === 'rodeo') return 'rodeo';
    if (activeModal === 'bullRiding') return 'bullRiding';
    return `tab:${activeTab}`;
  }, [openCareHut, openHabitat, activeModal, activeTab]);

  // Reset nudge cleanly whenever player moves to a different area
  useEffect(() => {
    if (prevAreaKeyRef.current !== currentAreaKey) {
      prevAreaKeyRef.current = currentAreaKey;
      setNudgeReason(null);
      setOverlayBannerDismissedArea(null);
      repeatTapStateRef.current = {
        areaKey: currentAreaKey,
        targetSig: '',
        sameTargetCount: 0,
        areaTapCount: 0,
        lastTapAt: Date.now(),
        completedAtStart: dailyFlow?.totalCompletedCount ?? 0,
      };
    }
  }, [currentAreaKey, dailyFlow?.totalCompletedCount]);

  // Gently note when a daily step is finished without ever auto-jumping the player out of their current pen or screen
  useEffect(() => {
    if (screen !== 'PLAYING' || !farm || farm.tutorialActive || !dailyFlow) {
      prevDailyCompletedRef.current = dailyFlow?.totalCompletedCount ?? null;
      return;
    }
    const prevCount = prevDailyCompletedRef.current;
    prevDailyCompletedRef.current = dailyFlow.totalCompletedCount;
    if (
      prevCount !== null &&
      dailyFlow.totalCompletedCount > prevCount &&
      !dailyFlow.nextOffer.isDayFinished &&
      dailyFlow.nextOffer.targetAreaKey !== currentAreaKey
    ) {
      // Never pull the player away from Fields or out of an open animal pen while they are playing
      if (activeTab === 'fields' || openHabitat !== null) {
        return;
      }

      setNudgeReason('areaDone');
      setOverlayBannerDismissedArea(null);
    }
  }, [
    screen,
    farm,
    dailyFlow,
    currentAreaKey,
    activeTab,
    openHabitat,
  ]);

  // Smoothly switch tabs between tutorial steps so toddlers glide through Farmer Clara's guide effortlessly
  useEffect(() => {
    if (screen !== 'PLAYING' || !farm || !farm.tutorialActive) {
      prevTutorialStepRef.current = farm?.tutorialStep ?? null;
      return;
    }
    const prevStep = prevTutorialStepRef.current;
    prevTutorialStepRef.current = farm.tutorialStep;
    if (prevStep === null || farm.tutorialStep <= prevStep) return;

    const step = farm.tutorialStep;
    // Stay on Fields after watering (step 3) so Eva & K. K. can keep planting as many crops as they like
    if (step === 5 || step === 6 || step === 7) {
      clearAutoSwitchTimer();
      autoSwitchTimerRef.current = window.setTimeout(() => {
        autoSwitchTimerRef.current = null;
        const nav = navStateRef.current;
        if (
          nav.screen !== 'PLAYING' ||
          nav.activeModal !== 'none' ||
          nav.seedPickerPlot !== null ||
          nav.pendingPlantPlot !== null
        ) {
          return;
        }
        if (step === 5) {
          setOpenHabitat(null);
          setHabitatAnimalIndex(null);
          navigateToTab('fields');
          setFarm((prev) => (prev ? { ...prev, selectedTool: 'harvest' } : prev));
          showToast('Crops are ripe! Moving to Fields to harvest!');
        } else if (step === 6) {
          navigateToTab('market');
          showToast('Harvest complete! Moving to the Market to sell!');
        } else if (step === 7) {
          navigateToTab('machinery');
          showToast('Great sale! Moving to the Machinery Shop!');
        }
      }, 1050);
    }
  }, [screen, farm?.tutorialActive, farm?.tutorialStep, clearAutoSwitchTimer, navigateToTab, showToast]);

  // Gentle dwell timer: if a child lingers in one area too long, softly offer the next daily step
  // (or a cozy book/home-chore break ONLY once all daily chores + Daily Star are complete)
  useEffect(() => {
    if (
      screen !== 'PLAYING' ||
      !farm ||
      farm.tutorialActive ||
      !dailyFlow ||
      (activeModal !== 'none' && activeModal !== 'rodeo') ||
      seedPickerPlot !== null ||
      pendingPlantPlot !== null ||
      showToolLesson ||
      visitingCoFarmerKey !== null
    ) {
      return;
    }

    const dwellMs = dwellResetTick > 0 ? 55000 : 38000;
    const timer = window.setTimeout(() => {
      setNudgeReason((prev) => prev ?? 'dwell');
      setOverlayBannerDismissedArea(null);
      setNextDockCollapsed(false);
    }, dwellMs);

    return () => window.clearTimeout(timer);
  }, [
    screen,
    farm,
    dailyFlow?.totalCompletedCount,
    dailyFlow?.totalRewardsWaiting,
    dailyFlow?.nextOffer.kind,
    currentAreaKey,
    activeModal,
    seedPickerPlot,
    pendingPlantPlot,
    showToolLesson,
    visitingCoFarmerKey,
    dwellResetTick,
  ]);

  const handleDismissNextNudge = useCallback(() => {
    setNudgeReason(null);
    setDwellResetTick((t) => t + 1);
    if (openHabitat !== null || activeModal === 'rodeo' || activeModal === 'bullRiding') {
      setOverlayBannerDismissedArea(currentAreaKey);
    } else {
      setNextDockCollapsed(true);
    }
  }, [openHabitat, activeModal, currentAreaKey]);

  const handleRunNextOffer = useCallback(() => {
    if (!dailyFlow) return;
    const offer = dailyFlow.nextOffer;
    setNudgeReason(null);
    setOverlayBannerDismissedArea(null);
    setDwellResetTick((t) => t + 1);
    repeatTapStateRef.current.sameTargetCount = 0;
    repeatTapStateRef.current.areaTapCount = 0;

    if (offer.kind === 'claimDailyStar') {
      handleClaimDailyStar();
    } else if (offer.kind === 'claimPhaseBonus') {
      handleClaimPhaseBonus(offer.phase);
    } else if (offer.kind === 'claimTodo') {
      handleClaimDailyTodo(offer.step.id, offer.step.rewardCoins, offer.step.rewardXp);
    } else if (offer.kind === 'chore') {
      handleDailyGuideAction(offer.step.action);
    } else if (offer.kind === 'cozyBreak') {
      handleOpenRodeo();
    }
  }, [
    dailyFlow,
    handleClaimDailyStar,
    handleClaimPhaseBonus,
    handleClaimDailyTodo,
    handleDailyGuideAction,
    handleOpenRodeo,
  ]);

  // Toddler repeat-tap awareness: notices when a young player repeatedly taps the same button/area
  // without advancing daily chores, and gently offers a one-click Next Step without blocking play
  const handleRootPointerDownCapture = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (
        screen !== 'PLAYING' ||
        !farm ||
        farm.tutorialActive ||
        !dailyFlow ||
        (activeModal !== 'none' && activeModal !== 'rodeo')
      ) {
        return;
      }

      const targetEl = e.target as HTMLElement | null;
      if (!targetEl || targetEl.closest('[data-next-step-control="true"]')) {
        return;
      }

      const now = Date.now();
      const interactive = targetEl.closest('button, canvas');
      const sig = interactive
        ? interactive.tagName === 'CANVAS'
          ? `canvas:${currentAreaKey}`
          : `btn:${(
              interactive.getAttribute('aria-label') ||
              interactive.textContent ||
              ''
            )
              .trim()
              .slice(0, 32)}`
        : `bg:${currentAreaKey}`;

      const tracker = repeatTapStateRef.current;
      const withinWindow = now - tracker.lastTapAt < 22000;
      const sameArea = tracker.areaKey === currentAreaKey;
      const madeProgress = dailyFlow.totalCompletedCount > tracker.completedAtStart;

      if (!withinWindow || !sameArea || madeProgress) {
        repeatTapStateRef.current = {
          areaKey: currentAreaKey,
          targetSig: sig,
          sameTargetCount: 1,
          areaTapCount: 1,
          lastTapAt: now,
          completedAtStart: dailyFlow.totalCompletedCount,
        };
        return;
      }

      tracker.lastTapAt = now;
      tracker.areaTapCount += 1;
      if (tracker.targetSig === sig) {
        tracker.sameTargetCount += 1;
      } else {
        tracker.targetSig = sig;
        tracker.sameTargetCount = 1;
      }

      const areaAlreadyFinished =
        !dailyFlow.nextOffer.isDayFinished &&
        dailyFlow.nextOffer.targetAreaKey !== currentAreaKey;

      const shouldNudge =
        (areaAlreadyFinished && (tracker.sameTargetCount >= 4 || tracker.areaTapCount >= 6)) ||
        (!areaAlreadyFinished && tracker.sameTargetCount >= 7);

      if (shouldNudge) {
        setNudgeReason('repeatTap');
        setOverlayBannerDismissedArea(null);
        setNextDockCollapsed(false);
        tracker.sameTargetCount = 0;
        tracker.areaTapCount = 0;
      }
    },
    [screen, farm, dailyFlow, activeModal, currentAreaKey]
  );

  const farmContextLabel = useMemo(() => {
    if (!farm || screen === 'TITLE') return "Ev's Meadowfarm · Title Screen";
    return `${farm.profile.farmName} · ${farm.season} Day ${farm.day}, Yr ${farm.year} (Lv ${farm.level})`;
  }, [farm, screen]);

  const incomingPendingTradesCount = useMemo(
    () =>
      activeFarmKey
        ? coFarmerTrades.filter((t) => t.toFarmKey === activeFarmKey && t.status === 'pending').length
        : 0,
    [activeFarmKey, coFarmerTrades]
  );

  const visitingShowcase = visitingCoFarmerKey ? coFarmerFarms[visitingCoFarmerKey] ?? null : null;

  if (screen === 'TITLE' || !farm) {
    return (
      <div className="relative w-full h-full">
        <TitleScreen
          profiles={profileSummaries}
          musicEnabled={musicEnabled}
          authUser={authUser}
          authBusy={authBusy}
          authNotice={authNotice}
          cloudSyncBusy={cloudSyncBusy}
          cloudSyncSummary={cloudSyncSummary}
          isOwnerAdmin={isOwnerAdmin}
          showCreateProfile={showCreateProfile}
          onChangeShowCreateProfile={setShowCreateProfile}
          onToggleMusic={handleToggleMusic}
          onSelectProfile={handleSelectProfile}
          onCreateProfile={handleCreateProfile}
          onUpdateProfile={handleUpdateProfile}
          onDeleteProfile={handleDeleteProfile}
          onSignInGoogle={() => void handleSignInGoogle()}
          onSignInGoogleRedirect={() => void handleSignInGoogleRedirect()}
          onDismissAuthNotice={() => setAuthNotice(null)}
          onSignOutGoogle={() => void handleSignOutGoogle()}
          onSyncCloudNow={authUser ? () => void runCloudSync(authUser, true) : undefined}
          onImportBackupCode={handleImportBackupCode}
          onOpenVisitors={() => setActiveModal('visitors')}
          onOpenLeaderboard={() => setActiveModal('leaderboard')}
          onOpenContact={() => setActiveModal('contact')}
        />
        {activeModal === 'leaderboard' && (
          <LeaderboardModal
            state={farm}
            profileSummaries={profileSummaries}
            authUser={authUser}
            authBusy={authBusy}
            authNotice={authNotice}
            onSignInGoogle={() => void handleSignInGoogle()}
            onSignInGoogleRedirect={() => void handleSignInGoogleRedirect()}
            onDismissAuthNotice={() => setAuthNotice(null)}
            neighbors={friends}
            coFarmerLinks={coFarmerLinks}
            coFarmerFarms={coFarmerFarms}
            coFarmerTrades={coFarmerTrades}
            initialSubTab={coFarmersSubTab}
            initialTradeTargetKey={coFarmersTradeTargetKey}
            onAddCoFarmerByCode={handleAddCoFarmerByCode}
            onRemoveCoFarmer={handleRemoveCoFarmer}
            onVisitCoFarmerFarm={handleVisitCoFarmerFarm}
            onSwitchProfile={(profileId) => {
              setActiveModal('none');
              handleSelectProfile(profileId);
            }}
            onSendTradeOffer={handleSendCoFarmerTrade}
            onAcceptTrade={handleAcceptCoFarmerTrade}
            onDeclineTrade={handleDeclineCoFarmerTrade}
            onCancelTrade={handleCancelCoFarmerTrade}
            onClose={() => setActiveModal('none')}
          />
        )}
        {visitingShowcase && (
          <CoFarmerFarmVisitModal
            showcase={visitingShowcase}
            alreadyGiftedToday={giftedTodayTargetKeys.has(visitingShowcase.farmKey)}
            canLeaveGift={Boolean(authUser?.emailVerified && farm)}
            onLeaveGiftBox={(giftType) => handleLeaveCoFarmerGiftBox(visitingShowcase, giftType)}
            onClose={() => setVisitingCoFarmerKey(null)}
            onOpenTrade={(farmKey) => {
              setVisitingCoFarmerKey(null);
              setCoFarmersTradeTargetKey(farmKey);
              setCoFarmersSubTab('trades');
              setActiveModal('leaderboard');
            }}
          />
        )}
        {activeModal === 'contact' && (
          <ContactUsModal
            defaultSenderName={farm ? farm.profile.farmerName : ''}
            farmContext={farmContextLabel}
            onClose={() => setActiveModal('none')}
          />
        )}
        {activeModal === 'visitors' && isOwnerAdmin && (
          <VisitorInsightsModal user={authUser} onClose={() => setActiveModal('none')} />
        )}
        {toast && (
          <div className="pointer-events-none fixed top-14 right-3 z-50 max-w-xs sm:max-w-sm rounded-xl border border-[#C9B38A] bg-[#FBF7EE] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#263A1F] shadow-lg">
            {toast}
          </div>
        )}
        <OfflineTravelNotice />
      </div>
    );
  }

  const fieldsNeedTutorialFocus =
    farm.tutorialActive &&
    activeTab !== 'fields' &&
    (farm.tutorialStep === 0 ||
      farm.tutorialStep === 1 ||
      farm.tutorialStep === 2 ||
      farm.tutorialStep === 5);

  const nextStepTargetTab =
    !farm.tutorialActive &&
    dailyFlow &&
    !dailyFlow.nextOffer.isDayFinished &&
    nudgeReason !== null
      ? dailyFlow.nextOffer.targetTab
      : null;

  const isWaterCropsOffer = Boolean(
    dailyFlow &&
      dailyFlow.nextOffer.kind === 'chore' &&
      dailyFlow.nextOffer.step.id === 'water-crops'
  );

  const navTabs: {
    id: FarmTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    accentClass: string;
    count?: number;
    waterAlertCount?: number;
    tutorialHighlight?: boolean;
  }[] = [
    {
      id: 'fields',
      label: 'Fields',
      icon: Sprout,
      accentClass: 'text-[#2D5A27]',
      count: readyToHarvestCount > 0 ? readyToHarvestCount : undefined,
      waterAlertCount: unwateredCropsCount > 0 ? unwateredCropsCount : undefined,
      tutorialHighlight:
        fieldsNeedTutorialFocus ||
        (!isWaterCropsOffer && nextStepTargetTab === 'fields' && activeTab !== 'fields'),
    },
    {
      id: 'animals',
      label: 'Animals',
      icon: PawPrint,
      accentClass: 'text-[#B45309]',
      count: animalsNeedingCare > 0 ? animalsNeedingCare : undefined,
      tutorialHighlight:
        (farm.tutorialActive && farm.tutorialStep === 3 && activeTab !== 'animals') ||
        (nextStepTargetTab === 'animals' && activeTab !== 'animals'),
    },
    {
      id: 'market',
      label: 'Market',
      icon: Store,
      accentClass: 'text-[#C2410C]',
      count: barnItemsCount > 0 ? barnItemsCount : undefined,
      tutorialHighlight:
        (farm.tutorialActive && farm.tutorialStep === 6 && activeTab !== 'market') ||
        (nextStepTargetTab === 'market' && activeTab !== 'market'),
    },
    {
      id: 'machinery',
      label: 'Machinery',
      icon: Tractor,
      accentClass: 'text-[#2D5A27]',
      tutorialHighlight: farm.tutorialActive && farm.tutorialStep === 7 && activeTab !== 'machinery',
    },
    {
      id: 'rewards',
      label: 'Rewards',
      icon: Trophy,
      accentClass: 'text-[#1D4ED8]',
      count: claimableFairRibbons > 0 ? claimableFairRibbons : undefined,
    },
    {
      id: 'friends',
      label: 'Co-Farmers',
      icon: Users,
      accentClass: 'text-[#D97706]',
      count: incomingPendingTradesCount > 0 ? incomingPendingTradesCount : undefined,
      tutorialHighlight: nextStepTargetTab === 'friends' && activeTab !== 'friends',
    },
  ];

  const showOverlayNextStep =
    !farm.tutorialActive &&
    !isWaterCropsOffer &&
    Boolean(dailyFlow) &&
    overlayBannerDismissedArea !== currentAreaKey &&
    ((dailyFlow &&
      !dailyFlow.nextOffer.isDayFinished &&
      (dailyFlow.nextOffer.targetAreaKey !== currentAreaKey || nudgeReason !== null)) ||
      (dailyFlow && dailyFlow.nextOffer.isDayFinished && nudgeReason !== null));

  const overlayNextStepBanner =
    showOverlayNextStep && dailyFlow ? (
      <NextStepDock
        variant="overlayBanner"
        offer={dailyFlow.nextOffer}
        completedCount={dailyFlow.totalCompletedCount}
        totalCount={dailyFlow.totalCount}
        nextDayCountdown={nextDayClock?.shortLabel}
        gentleNudge={nudgeReason !== null}
        nudgeReason={
          nudgeReason ??
          (!dailyFlow.nextOffer.isDayFinished &&
          dailyFlow.nextOffer.targetAreaKey !== currentAreaKey
            ? 'areaDone'
            : null)
        }
        onRunOffer={handleRunNextOffer}
        onCycleBreakIdea={() => setBreakIdeaOffset((o) => o + 1)}
        onDismissNudge={handleDismissNextNudge}
      />
    ) : null;

  return (
    <div
      onPointerDownCapture={handleRootPointerDownCapture}
      className="relative flex flex-col w-full h-dvh overflow-hidden select-none bg-[#F4EFE4]"
    >
      {/* COMPACT SINGLE-LINE TOP BAR (Never overlaps playfield) */}
      <header className="shrink-0 z-30 border-b border-[#DFD2B8] bg-[#FBF7EE] px-2 sm:px-4 py-1.5 text-[#2B241A]">
        <div className="max-w-7xl mx-auto flex flex-nowrap items-center justify-between gap-1.5 sm:gap-2.5 min-w-0">
          {/* Left: Ev's Meadowfarm + Worth, Level & Day Phase Countdown on one clean line */}
          <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="font-[var(--font-display)] text-xs sm:text-sm md:text-base font-bold text-[#263A1F] leading-none whitespace-nowrap truncate min-w-0 shrink">
              Ev&apos;s Meadowfarm
            </span>

            <span className="hidden xl:inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B5B4A] whitespace-nowrap shrink-0">
              <span aria-hidden="true">·</span>
              <span>
                {farm.season} Day {farm.day}, Yr {farm.year}
              </span>
              <WeatherIcon weather={farm.weather} className="w-3.5 h-3.5 shrink-0" />
            </span>

            <div className="h-4 w-px bg-[#E3D7C1] shrink-0 hidden sm:block" />

            <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-bold shrink-0">
              <div
                className="font-[var(--font-mono)] text-[#2D5A27] tabular-nums whitespace-nowrap shrink-0"
                title="Farm Coins"
              >
                ${farm.coins}
              </div>

              <div
                className="inline-flex items-center gap-0.5 sm:gap-1 text-[#78350F] tabular-nums whitespace-nowrap shrink-0"
                title={getRankTitle(farm.level)}
              >
                <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D97706] shrink-0" />
                <span>Lv {farm.level}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('click');
                  showToast(
                    nextDayClock && dayPhaseInfo
                      ? `${farm.season} Day ${farm.day} (Yr ${farm.year}) · ${farm.weather} · ${dayPhaseInfo.label} · ${dayPhaseInfo.nextPhaseLabel} in ${dayPhaseInfo.nextPhaseShortCountdown} · Sunrise in ${nextDayClock.longLabel}!`
                      : `${farm.season} Day ${farm.day} · ${farm.weather} · A new farm morning arrives every 4 hours!`
                  );
                }}
                title={`${farm.season} Day ${farm.day}, Yr ${farm.year} · ${farm.weather} · Morning, Afternoon & Night progress`}
                className={`h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 font-[var(--font-mono)] tabular-nums ${
                  farm.tutorialActive && farm.tutorialStep === 4
                    ? 'border border-[#D97706] bg-[#FEF3C7] text-[#92400E] ring-2 ring-[#F59E0B]/60'
                    : dayPhaseInfo?.phase === 'night'
                    ? 'border border-[#C7D2FE] bg-[#EEF2FF] text-[#312E81] hover:bg-[#E0E7FF]'
                    : dayPhaseInfo?.phase === 'afternoon'
                    ? 'border border-[#F59E0B]/60 bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]'
                    : 'border border-[#B7D4B0] bg-[#ECF8E9] text-[#1E4E24] hover:bg-[#DFF1DA]'
                }`}
              >
                {dayPhaseInfo?.phase === 'night' ? (
                  <Moon className="w-3.5 h-3.5 text-[#312E81] shrink-0" />
                ) : dayPhaseInfo?.phase === 'afternoon' ? (
                  <Sunset className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-[#2D5A27] shrink-0" />
                )}
                <span>{dayPhaseInfo?.label ?? 'Morning'}</span>
                <span>{nextDayClock?.shortLabel ?? '4h 00m'}</span>
              </button>

              {unopenedPorchGifts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    farmAudio.playSfx('click');
                    navigateToTab('fields');
                    window.setTimeout(() => {
                      if (fieldsScrollRef.current) {
                        fieldsScrollRef.current.scrollTo({
                          top: 0,
                          behavior: 'smooth',
                        });
                      }
                    }, 80);
                  }}
                  title="Open Co-Farmer Gift Box waiting on your farm porch"
                  className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl bg-[#BE185D] hover:bg-[#9D174D] text-[11px] sm:text-xs font-bold text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                >
                  <Gift className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden lg:inline">Porch Gift</span>
                  <span>({unopenedPorchGifts.length})</span>
                </button>
              )}

              {illAnimalsCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    farmAudio.playSfx('click');
                    setOpenCareHut(true);
                  }}
                  title="Visit Cozy Animal Care Hut"
                  className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-[11px] sm:text-xs font-bold text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                >
                  <HeartPulse className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden lg:inline">Care Hut</span>
                  <span>({illAnimalsCount})</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Chores, Almanac & Three-Bar Dropdown Menu (Sound, Install, Share & Menu inside) */}
          <div className="flex flex-nowrap items-center gap-1 sm:gap-1.5 shrink-0">
            {!farm.tutorialActive && (
              <DailyFarmGuide
                variant="headerButton"
                state={farm}
                activeTab={activeTab}
                nowMs={nowMs}
                nextDayCountdown={nextDayClock?.shortLabel}
                onExecuteAction={handleDailyGuideAction}
                onClaimTodoReward={handleClaimDailyTodo}
                onClaimPhaseBonus={handleClaimPhaseBonus}
                onClaimDailyStar={handleClaimDailyStar}
              />
            )}

            <button
              type="button"
              onClick={() => {
                farmAudio.playSfx('click');
                setMenuDropdownOpen(false);
                setActiveModal('almanac');
              }}
              title="Seasonal Planting Almanac"
              aria-label="Seasonal Planting Almanac"
              className="h-8 sm:h-9 min-w-[32px] sm:min-w-[36px] px-2 sm:px-2.5 rounded-xl border border-[#D5C6AA] bg-white text-xs font-bold text-[#2B241A] hover:bg-[#F3EBD8] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4 text-[#2D5A27] shrink-0" />
              <span className="hidden md:inline">Almanac</span>
            </button>

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => {
                  farmAudio.playSfx('click');
                  setMenuDropdownOpen((prev) => !prev);
                }}
                aria-label="Farm Menu"
                aria-expanded={menuDropdownOpen}
                aria-haspopup="menu"
                className={`h-8 sm:h-9 w-8 sm:w-9 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                  menuDropdownOpen
                    ? 'border-[#2D5A27] bg-[#ECF8E9] text-[#1E4E24]'
                    : 'border-[#D5C6AA] bg-white text-[#2B241A] hover:bg-[#F3EBD8]'
                }`}
              >
                <Menu className="w-4 h-4" />
              </button>

              {menuDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setMenuDropdownOpen(false)}
                    aria-hidden="true"
                  />
                  <div
                    role="menu"
                    aria-label="Farm Menu Options"
                    className="absolute right-0 top-full mt-1.5 z-40 w-60 rounded-2xl border-2 border-[#D4C5AA] bg-[#FBF7EE] shadow-xl overflow-hidden text-[#2B241A]"
                  >
                    <div className="px-3 py-2 bg-[#F3EBD8] border-b border-[#E3D7C1] text-[11px] font-extrabold uppercase tracking-wide text-[#6B5B4A]">
                      Sound &amp; Menu
                    </div>

                    <div className="p-1.5 space-y-1 border-b border-[#E7DCC7]">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleToggleMusic}
                        className="w-full min-h-[40px] px-2.5 py-1.5 rounded-xl hover:bg-[#F2E9D6] flex items-center justify-between gap-2 text-xs font-bold cursor-pointer transition-colors"
                      >
                        <span className="inline-flex items-center gap-2">
                          {musicEnabled ? (
                            <Volume2 className="w-4 h-4 text-[#2D5A27] shrink-0" />
                          ) : (
                            <VolumeX className="w-4 h-4 text-[#8C6E52] shrink-0" />
                          )}
                          <span>Farm Music</span>
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${
                            musicEnabled
                              ? 'bg-[#ECF8E9] text-[#1E4E24] border border-[#B7D4B0]'
                              : 'bg-[#F5EFE0] text-[#7A6A55] border border-[#D8CCB4]'
                          }`}
                        >
                          {musicEnabled ? 'On' : 'Muted'}
                        </span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleToggleSfx}
                        className="w-full min-h-[40px] px-2.5 py-1.5 rounded-xl hover:bg-[#F2E9D6] flex items-center justify-between gap-2 text-xs font-bold cursor-pointer transition-colors"
                      >
                        <span className="inline-flex items-center gap-2">
                          {sfxEnabled ? (
                            <Volume2 className="w-4 h-4 text-[#2D5A27] shrink-0" />
                          ) : (
                            <VolumeX className="w-4 h-4 text-[#8C6E52] shrink-0" />
                          )}
                          <span>Sound Effects</span>
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${
                            sfxEnabled
                              ? 'bg-[#ECF8E9] text-[#1E4E24] border border-[#B7D4B0]'
                              : 'bg-[#F5EFE0] text-[#7A6A55] border border-[#D8CCB4]'
                          }`}
                        >
                          {sfxEnabled ? 'On' : 'Off'}
                        </span>
                      </button>
                    </div>

                    {/* Install & Share inside three-bar dropdown */}
                    <div className="p-1.5 space-y-1 border-b border-[#E7DCC7]">
                      <PWAInstallButton
                        menuItem
                        onModalClose={() => setMenuDropdownOpen(false)}
                      />
                      <ShareAppButton
                        menuItem
                        farmName={farm.profile.farmName}
                        onModalClose={() => setMenuDropdownOpen(false)}
                      />
                    </div>

                    <div className="p-1.5 space-y-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          farmAudio.playSfx('click');
                          setMenuDropdownOpen(false);
                          setPauseInitialEditTab('farmer');
                          setActiveModal('pause');
                        }}
                        className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl hover:bg-[#F2E9D6] flex items-center gap-2 text-xs font-bold text-left cursor-pointer transition-colors"
                      >
                        <Sparkles className="w-4 h-4 text-[#D97706] shrink-0" />
                        <span>Dress Up &amp; Profile</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          farmAudio.playSfx('click');
                          setMenuDropdownOpen(false);
                          setPauseInitialEditTab(undefined);
                          setActiveModal('pause');
                        }}
                        className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl hover:bg-[#F2E9D6] flex items-center gap-2 text-xs font-bold text-left cursor-pointer transition-colors"
                      >
                        <Settings className="w-4 h-4 text-[#2D5A27] shrink-0" />
                        <span>Pause &amp; Cloud Save</span>
                      </button>

                      {isOwnerAdmin && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            farmAudio.playSfx('click');
                            setMenuDropdownOpen(false);
                            setActiveModal('visitors');
                          }}
                          className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#EEF8EB] hover:bg-[#DFF2DA] border border-[#C6DFBF] flex items-center gap-2 text-xs font-bold text-[#1E4E24] text-left cursor-pointer transition-colors"
                        >
                          <BarChart3 className="w-4 h-4 text-[#2D5A27] shrink-0" />
                          <span>Visitor Insights</span>
                        </button>
                      )}

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          farmAudio.playSfx('click');
                          setMenuDropdownOpen(false);
                          setActiveModal('contact');
                        }}
                        className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl hover:bg-[#F2E9D6] flex items-center gap-2 text-xs font-bold text-left cursor-pointer transition-colors"
                      >
                        <Mail className="w-4 h-4 text-[#6B5B4A] shrink-0" />
                        <span>Contact Us</span>
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          farmAudio.playSfx('click');
                          setMenuDropdownOpen(false);
                          flushFarmSave(farm);
                          refreshProfiles();
                          setFieldUndoStack([]);
                          tabHistoryRef.current = [];
                          setPauseInitialEditTab(undefined);
                          setActiveModal('none');
                          setScreen('TITLE');
                        }}
                        className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl hover:bg-[#FEE2E2]/70 flex items-center gap-2 text-xs font-bold text-[#991B1B] text-left cursor-pointer transition-colors"
                      >
                        <Home className="w-4 h-4 shrink-0" />
                        <span>Switch Farm / Title</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* IN-FLOW FARMER CLARA TUTORIAL GUIDE (Only shown during starter tutorial; Daily To-Do now lives right in the top banner!) */}
      {activeTab !== 'animals' && farm.tutorialActive && activeModal === 'none' && (
        <div className="shrink-0 z-10 bg-[#EFE7D6] border-b border-[#DFD2B8] px-2.5 sm:px-4 py-2">
          <TutorialGuide
            step={farm.tutorialStep}
            active={farm.tutorialActive}
            onDismiss={() => setFarm((prev) => (prev ? { ...prev, tutorialActive: false } : prev))}
          />
        </div>
      )}

      {/* DEDICATED FULL-SPACE CATEGORY PLAY SCREEN */}
      <main className="flex-1 min-h-0 relative overflow-hidden">
        {activeTab === 'fields' && (
          <div
            className={`flex flex-col w-full h-full overflow-hidden ${
              farm.season === 'Winter'
                ? 'bg-[#DCE6EC]'
                : farm.season === 'Autumn'
                ? 'bg-[#8B9A46]'
                : farm.season === 'Summer'
                ? 'bg-[#5B9A40]'
                : 'bg-[#69A34E]'
            }`}
          >
            {/* Scrollable Farm Field Play Area — Farm Gate quick strip at the top, fields grow smoothly downward */}
            <div
              ref={fieldsScrollRef}
              className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y farm-scroll flex flex-col"
            >
              {/* Recipient Porch Gift Boxes left at the Gate by Co-Farmers */}
              {unopenedPorchGifts.length > 0 && (
                <div className="shrink-0 w-full px-2.5 sm:px-4 pt-2 space-y-2">
                  <div className="max-w-5xl mx-auto space-y-2">
                    {unopenedPorchGifts.map((gift) => {
                      const meta = CO_FARMER_GIFT_META[gift.giftType];
                      return (
                        <div
                          key={gift.giftId}
                          className="rounded-2xl border-2 border-[#EC4899]/65 bg-gradient-to-r from-[#FDF2F8] via-[#FFFBEB] to-[#FBF7EE] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shadow-sm"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-[#BE185D] text-white flex items-center justify-center text-xl shrink-0 shadow-xs">
                              <span role="img" aria-label={meta.name}>
                                {meta.emoji}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-[var(--font-display)] text-xs sm:text-sm font-bold text-[#831843]">
                                  Porch Gift Box: {meta.name}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-white border border-[#F9A8D4] text-[11px] font-bold text-[#9D174D]">
                                  From: {gift.fromFarmerName} · {gift.fromFarmName}
                                </span>
                              </div>
                              <p className="text-[11px] font-semibold text-[#5C4B3A] mt-0.5">
                                Waiting on your farm porch! Tap to unwrap ({meta.rewardSummary}).
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleOpenPorchGiftBox(gift)}
                            className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#BE185D] hover:bg-[#9D174D] text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
                          >
                            <Gift className="w-4 h-4 shrink-0" />
                            <span>Open Gift!</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Pretty Farm Gate Strip: Pack Farm Basket for K. K.'s Café + Seasonal County Fair Pavilion */}
              <FarmGateQuickStrip
                state={farm}
                shiftPhase={dayPhaseInfo?.phase ?? 'morning'}
                onOpenFarmBasket={() => setActiveModal('farmBasket')}
                onOpenFair={() => setActiveModal('fair')}
              />

              <div className="w-full shrink-0">
                <FarmCanvas
                  state={farm}
                  viewMode="fields"
                  effectsQueue={effectsQueue}
                  onConsumeEffects={handleConsumeEffects}
                  onPlotClick={handlePlotClick}
                />
              </div>

              {/* Scarecrow Protection & Add More Plots Bar right below the fields */}
              {(() => {
                const currentFields = Math.floor(farm.plots.length / PLOTS_PER_FIELD);
                const maxReached = currentFields >= MAX_FIELD_COUNT;
                const nextCost = getNextFieldCost(farm.plots.length);
                const canAfford = farm.coins >= nextCost;
                const scCov = getScarecrowCoverage(farm);
                const missingScarecrows = Math.max(0, scCov.needed - scCov.owned);
                const scarecrowMaxed = scCov.owned >= MAX_SCARECROWS;
                const canAffordScarecrow = farm.coins >= SCARECROW_COST;
                const assistant = getFarmAssistant(farm);
                const staffing = getWorkerStaffingOverview(farm);
                const totalCrewHired = getHiredWorkerCount(farm);
                const totalCrewSlots = 1 + staffing.totalNeededSpecialists;
                const discountPct = Math.round(getMachineryDiscountRate(farm) * 100);
                return (
                  <div className="shrink-0 px-3 sm:px-5 py-3 border-t border-[#3F6B2E]/30 bg-[#FBF7EE]/95 space-y-2.5">
                    {/* Field Scarecrows Protection Status & Quick Buy */}
                    <div
                      className={`max-w-4xl mx-auto rounded-xl border px-3 py-2 flex flex-wrap items-center justify-between gap-2 ${
                        scCov.unprotectedPlots > 0
                          ? 'border-[#F59E0B]/60 bg-[#FFFBEB]'
                          : 'border-[#BBD9B4] bg-[#F1F9EF]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ScarecrowIcon className="w-7 h-7 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-[#263A1F] font-[var(--font-display)] flex flex-wrap items-center gap-1.5">
                            <span>
                              Field Scarecrows: {scCov.owned}
                              {scCov.plantedPlots > 0 ? `/${scCov.needed} needed` : ''}
                            </span>
                            <span className="font-[var(--font-mono)] text-[11px] font-semibold text-[#6B5B4A]">
                              (Guards {scCov.coveredPlots} plots · 1 per 4 crops)
                            </span>
                          </div>
                          <p
                            className={`text-[11px] font-semibold ${
                              scCov.unprotectedPlots > 0 ? 'text-[#B45309]' : 'text-[#2D5A27]'
                            }`}
                          >
                            {scCov.unprotectedPlots > 0
                              ? `${scCov.unprotectedPlots} planted ${
                                  scCov.unprotectedPlots === 1 ? 'plot is' : 'plots are'
                                } open to crows! Buy ${missingScarecrows} more ${
                                  missingScarecrows === 1 ? 'Scarecrow' : 'Scarecrows'
                                } to protect your harvest.`
                              : scCov.plantedPlots > 0
                              ? 'All planted crops are safely guarded from crows!'
                              : 'Each Scarecrow protects 4 planted crop plots from hungry crows.'}
                          </p>
                        </div>
                      </div>

                      {!scarecrowMaxed && (
                        <button
                          type="button"
                          onClick={handleBuyScarecrow}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shadow-xs ${
                            scCov.unprotectedPlots > 0 && canAffordScarecrow
                              ? 'bg-[#D97706] hover:bg-[#B45309] text-white'
                              : canAffordScarecrow
                              ? 'bg-[#2D5A27] hover:bg-[#23481E] text-white'
                              : 'bg-[#EFE6D4] border border-[#C9B38A] text-[#6B5B4A]'
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5 shrink-0" />
                          <span>Buy Scarecrow · ${SCARECROW_COST}</span>
                        </button>
                      )}
                    </div>

                    {/* Farm Workers & Barn Crew Quick Access right below Scarecrows (scaled by farm size) */}
                    {(() => {
                      const featuredWorkers = FARM_WORKERS.filter(
                        (w) => hasHiredWorker(farm, w.id) || Boolean(farm.workerProfiles?.[w.id])
                      ).slice(0, 4);
                      const previewWorkers =
                        featuredWorkers.length > 0 ? featuredWorkers : FARM_WORKERS.slice(0, 3);
                      const missingSummary = staffing.missingRoles
                        .slice(0, 3)
                        .map((r) => `+${r.missing} ${FARM_WORKER_MAP[r.workerId].roleLabel} (${r.zoneLabel})`)
                        .join(' · ');
                      const extraMissing = Math.max(0, staffing.missingRoles.length - 3);
                      const needsStaffing = staffing.totalMissingSpecialists > 0;
                      return (
                        <div
                          className={`max-w-4xl mx-auto rounded-xl border px-3 py-2 flex flex-wrap items-center justify-between gap-2 ${
                            !needsStaffing
                              ? 'border-[#8CB883] bg-[#EDF7EA]'
                              : 'border-[#D97706]/55 bg-[#FFFBEB]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="flex items-center -space-x-1.5 shrink-0">
                              {assistant.tier > 0 ? (
                                <div className="w-8 h-9 rounded-lg bg-[#EBF6E7] border border-[#C5DCBE] flex items-center justify-center overflow-hidden shadow-xs">
                                  <CustomFarmerPortrait
                                    farmer={assistant.avatar}
                                    className="w-8 h-9"
                                    showBackdrop={false}
                                  />
                                </div>
                              ) : (
                                <FarmhandIcon className="w-7 h-7 shrink-0" />
                              )}
                              {previewWorkers.map((w) => {
                                const wp = getFarmWorkerProfile(farm, w.id);
                                return (
                                  <div
                                    key={w.id}
                                    title={`${wp.name} · ${w.roleLabel}`}
                                    className="w-8 h-9 rounded-lg bg-[#F4ECDC] border border-[#D5C6AA] flex items-center justify-center overflow-hidden shadow-xs"
                                  >
                                    <CustomFarmerPortrait
                                      farmer={wp.avatar}
                                      className="w-8 h-9"
                                      showBackdrop={false}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-bold text-[#263A1F] font-[var(--font-display)] flex flex-wrap items-center gap-1.5">
                                <span>Farm Workers &amp; Crew</span>
                                <span className="font-[var(--font-mono)] text-[11px] font-semibold text-[#6B5B4A] tabular-nums">
                                  ({totalCrewHired}/{totalCrewSlots} Staffed · {staffing.fieldCount} Fields · {staffing.totalAnimals} Animals
                                  {discountPct > 0 ? ` · ${discountPct}% Machinery Off` : ''})
                                </span>
                              </div>
                              <p
                                className={`text-[11px] font-semibold ${
                                  needsStaffing ? 'text-[#B45309]' : 'text-[#2D5A27]'
                                }`}
                              >
                                {needsStaffing
                                  ? `Need for farm size: ${missingSummary}${
                                      extraMissing > 0 ? ` (+${extraMissing} more areas)` : ''
                                    }`
                                  : `All farm areas are staffed for your ${staffing.fieldCount} fields & ${staffing.totalAnimals} animals!`}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => openFarmCrewModal('workers')}
                            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shadow-xs ${
                              needsStaffing
                                ? 'bg-[#D97706] hover:bg-[#B45309] text-white'
                                : 'bg-white hover:bg-[#EFE6D4] border border-[#2D5A27]/40 text-[#263A1F]'
                            }`}
                          >
                            <Users className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {needsStaffing
                                ? `Staff Crew (${totalCrewHired}/${totalCrewSlots})`
                                : 'Manage Workers'}
                            </span>
                          </button>
                        </div>
                      );
                    })()}

                    {/* Add More Plots Control */}
                    <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold text-[#263A1F] font-[var(--font-display)]">
                          {farm.plots.length} Plots · {currentFields}/{MAX_FIELD_COUNT} Fields
                        </div>
                        <p className="text-[11px] font-medium text-[#5C4E3C]">
                          {maxReached
                            ? 'All 12 cropland fields are unlocked! Scroll up and down to tend all your plots.'
                            : 'Need more room to grow? Add a new 4×4 field below and scroll down to tend your plots.'}
                        </p>
                      </div>

                      {!maxReached && (
                        <button
                          type="button"
                          onClick={handleAddNewField}
                          className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shadow-xs ${
                            canAfford
                              ? 'bg-[#2D5A27] hover:bg-[#23481E] text-white active:scale-[0.98]'
                              : 'bg-[#EFE6D4] border border-[#C9B38A] text-[#6B5B4A] hover:bg-[#E7DBC4]'
                          }`}
                        >
                          <Plus className="w-4 h-4 shrink-0" />
                          <span>
                            Add More Plots (+{PLOTS_PER_FIELD}) · ${nextCost}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Compact In-Flow Field Controls Dock: Tool Tabs first, Info + Why? neatly underneath */}
            <div className="shrink-0 border-t border-[#DFD2B8] bg-[#F4ECDC] px-2 py-1 flex flex-col items-center gap-1">
              {/* Row 1: Field Tool Tabs (Till, Plant, Water, Compost, Harvest) */}
              <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto overscroll-x-contain touch-pan-x max-w-full">
                {(() => {
                  const tractorTier = getMachineryTier(farm, 'tractor');
                  const sprinklerTier = getMachineryTier(farm, 'sprinklers');
                  const composterTier = getMachineryTier(farm, 'composter');
                  const harvesterTier = getMachineryTier(farm, 'harvester');
                  const fieldCompostReady = composterTier >= 2 || tractorTier >= 2;
                  const rowCompostReady = composterTier >= 1;
                  return [
                    {
                      id: 'till' as ToolId,
                      label:
                        tractorTier >= 2
                          ? 'Field Tractor Till'
                          : tractorTier === 1
                          ? 'Row Tractor Till'
                          : 'Till',
                      icon: tractorTier >= 1 ? Tractor : Shovel,
                      hintStep: 0,
                    },
                    {
                      id: 'plant' as ToolId,
                      label:
                        tractorTier >= 2
                          ? 'Field Tractor Plant'
                          : tractorTier === 1
                          ? 'Row Tractor Plant'
                          : 'Plant',
                      icon: tractorTier >= 1 ? Tractor : Sprout,
                      hintStep: 1,
                    },
                    {
                      id: 'water' as ToolId,
                      label:
                        sprinklerTier >= 2
                          ? 'Field Sprinklers'
                          : sprinklerTier === 1
                          ? 'Row Sprinklers'
                          : 'Water',
                      icon: Droplets,
                      hintStep: 2,
                    },
                    {
                      id: 'compost' as ToolId,
                      label: fieldCompostReady
                        ? `Field Compost (${farm.compostBags})`
                        : rowCompostReady
                        ? `Row Compost (${farm.compostBags})`
                        : `Compost (${farm.compostBags})`,
                      icon: Sparkles,
                      hintStep: -1,
                    },
                    {
                      id: 'harvest' as ToolId,
                      label:
                        readyToHarvestCount > 0
                          ? `Harvest (${readyToHarvestCount})`
                          : harvesterTier >= 2
                          ? 'Field Harvester'
                          : harvesterTier === 1
                          ? 'Row Harvester'
                          : 'Harvest',
                      icon: Wheat,
                      hintStep: 5,
                    },
                  ] as const;
                })().map((t) => {
                  const Icon = t.icon;
                  const active = farm.selectedTool === t.id;
                  const nextToolGlow =
                    !farm.tutorialActive &&
                    dailyFlow?.nextOffer.kind === 'chore' &&
                    dailyFlow.nextOffer.targetTool === t.id &&
                    !active;
                  const guideGlow =
                    (farm.tutorialActive && farm.tutorialStep === t.hintStep && !active) ||
                    nextToolGlow;

                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelectTool(t.id)}
                      className={`min-h-[36px] px-2.5 sm:px-3 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#2D5A27] text-white shadow-sm'
                          : guideGlow
                          ? 'bg-[#FEF3C7] text-[#92400E] ring-2 ring-[#F59E0B]'
                          : 'bg-[#FBF7EE] border border-[#D5C6AA] text-[#3A3022] hover:bg-[#EFE7D6]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}

                <div className="w-px h-6 bg-[#D5C6AA] mx-0.5 shrink-0" aria-hidden="true" />

                <button
                  type="button"
                  disabled={fieldUndoStack.length === 0}
                  onClick={handleUndoFieldAction}
                  title={
                    fieldUndoStack.length > 0
                      ? `Undo ${fieldUndoStack[fieldUndoStack.length - 1].summary}`
                      : 'Undo last crop planted or plot prepped'
                  }
                  aria-label="Undo last field action"
                  className={`min-h-[36px] px-2.5 sm:px-3 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                    fieldUndoStack.length > 0
                      ? 'bg-[#FFF8EB] border border-[#D97706]/60 text-[#92400E] hover:bg-[#FEF3C7] shadow-xs cursor-pointer'
                      : 'bg-[#F3ECE0] border border-[#DFD2B8] text-[#9A8B78] opacity-60 cursor-not-allowed'
                  }`}
                >
                  <Undo2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Undo
                    {fieldUndoStack.length > 1 ? ` (${fieldUndoStack.length})` : ''}
                  </span>
                </button>
              </div>

              {/* Row 2 (Under Tool Tabs): Compact 1-line tool info + quick Compost actions + Why? button */}
              <div className="max-w-3xl w-full flex flex-wrap items-center justify-between gap-2 px-2 py-0.5 text-[11px] text-[#2B241A]">
                <div className="min-w-0 truncate flex-1">
                  <span className="font-bold text-[#2D5A27]">
                    {TOOL_LESSONS[farm.selectedTool].name}:{' '}
                  </span>
                  <span className="font-medium text-[#4A3D2C]">
                    {(() => {
                      const tractorTier = getMachineryTier(farm, 'tractor');
                      const sprinklerTier = getMachineryTier(farm, 'sprinklers');
                      const composterTier = getMachineryTier(farm, 'composter');
                      const harvesterTier = getMachineryTier(farm, 'harvester');
                      if (farm.selectedTool === 'compost' && farm.compostBags === 0) {
                        return 'Out of Compost! Buy a bag or visit Horses for free daily manure soil.';
                      }
                      if (farm.selectedTool === 'till' && tractorTier >= 2) {
                        return 'Field Tractor active: tap any field to till the entire field in 1 click!';
                      }
                      if (farm.selectedTool === 'till' && tractorTier === 1) {
                        return 'Row Tractor active: tap any row to till 4 plots at once!';
                      }
                      if (farm.selectedTool === 'plant' && tractorTier >= 2) {
                        return 'Field Tractor active: tap any tilled field to plant the entire field in 1 click!';
                      }
                      if (farm.selectedTool === 'plant' && tractorTier === 1) {
                        return 'Row Tractor active: tap any tilled row to plant 4 plots at once!';
                      }
                      if (farm.selectedTool === 'plant' && tractorTier === 0) {
                        return 'Hands-On Planting: tap a brown tilled plot to pick seeds, dig 3 holes, drop seeds, and cover the soil!';
                      }
                      if (farm.selectedTool === 'water' && sprinklerTier >= 2) {
                        return 'Field Sprinklers active: tap any field to water every crop in 1 click!';
                      }
                      if (farm.selectedTool === 'water' && sprinklerTier === 1) {
                        return 'Row Sprinklers active: tap any row to water 4 plots at once!';
                      }
                      if (farm.selectedTool === 'compost' && (composterTier >= 2 || tractorTier >= 2)) {
                        return 'Field Compost active: tap any field to enrich the whole field in 1 click!';
                      }
                      if (farm.selectedTool === 'compost' && composterTier === 1) {
                        return 'Compost Spreader active: tap any row to enrich 4 plots at once!';
                      }
                      if (farm.selectedTool === 'harvest' && harvesterTier >= 2) {
                        return 'Field Harvester active: tap any field to harvest every ripe crop in 1 click!';
                      }
                      if (farm.selectedTool === 'harvest' && harvesterTier === 1) {
                        return 'Row Harvester active: tap any row to harvest every ripe crop in that row!';
                      }
                      return TOOL_LESSONS[farm.selectedTool].shortLine;
                    })()}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {farm.selectedTool === 'compost' && farm.compostBags === 0 && (
                    <>
                      <button
                        type="button"
                        disabled={farm.coins < STORE_COMPOST_BAG_COST}
                        onClick={() => handleBuyCompost(1)}
                        className="min-h-[24px] px-2 py-0.5 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-[11px] font-bold cursor-pointer disabled:opacity-45 whitespace-nowrap"
                      >
                        Buy Bag (${STORE_COMPOST_BAG_COST})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          farmAudio.playSfx('click');
                          if (farm.animals.horses.unlocked) {
                            handleOpenHabitat('horses');
                          } else {
                            handleSelectTab('animals');
                            setFocusedAnimal('horses');
                          }
                        }}
                        className="min-h-[24px] px-2 py-0.5 rounded-lg bg-[#2D5A27] hover:bg-[#23481E] text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        Horses (Free Soil)
                      </button>
                    </>
                  )}
                  {(() => {
                    const untilledCount = farm.plots.filter((p) => p.stage === 'fallow' || p.withered).length;
                    const thirstyCount = farm.plots.filter(
                      (p) => p.stage === 'planted' && !p.withered && !p.wateredToday
                    ).length;
                    const ripeCount = farm.plots.filter(
                      (p) =>
                        p.stage === 'planted' &&
                        p.cropId !== null &&
                        !p.withered &&
                        p.growthDays >= CROPS[p.cropId].growthDays
                    ).length;
                    const crewCount = getHiredWorkerCount(farm);
                    return (
                      <>
                        {(() => {
                          const tractorTier = getMachineryTier(farm, 'tractor');
                          const firstUntilled =
                            untilledCount > 0
                              ? farm.plots.find((p) => p.stage === 'fallow' || p.withered)
                              : undefined;
                          if (
                            tractorTier >= 1 &&
                            firstUntilled &&
                            (farm.selectedTool === 'till' || !hasHiredWorker(farm, 'equipment_operator'))
                          ) {
                            const targetFieldIdx = Math.floor(firstUntilled.id / PLOTS_PER_FIELD);
                            const countInScope =
                              tractorTier >= 2
                                ? farm.plots.filter(
                                    (p) =>
                                      Math.floor(p.id / PLOTS_PER_FIELD) === targetFieldIdx &&
                                      (p.stage === 'fallow' || p.withered)
                                  ).length
                                : farm.plots.filter(
                                    (p) =>
                                      p.row === firstUntilled.row && (p.stage === 'fallow' || p.withered)
                                  ).length;
                            return (
                              <button
                                type="button"
                                onClick={() => executePlotAction(firstUntilled.id, undefined, 'till')}
                                title={
                                  tractorTier >= 2
                                    ? `Field Tractor: till Field ${targetFieldIdx + 1} in 1 click`
                                    : `Row Tractor: till Row ${firstUntilled.row + 1} in 1 click`
                                }
                                className="min-h-[26px] px-2 py-0.5 rounded-lg bg-[#2D5A27] hover:bg-[#23481E] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shadow-xs"
                              >
                                <Tractor className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  {tractorTier >= 2
                                    ? `Till Field ${targetFieldIdx + 1} (${countInScope})`
                                    : `Till Row ${firstUntilled.row + 1} (${countInScope})`}
                                </span>
                              </button>
                            );
                          }
                          return null;
                        })()}
                        {hasHiredWorker(farm, 'equipment_operator') && untilledCount > 0 && (
                          <button
                            type="button"
                            onClick={() => handleRunFarmWorker('equipment_operator')}
                            title="Equipment Operator: till every open or withered plot across your fields"
                            className="min-h-[26px] px-2 py-0.5 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <FarmWorkerIcon workerId="equipment_operator" className="w-3.5 h-3.5 shrink-0" />
                            <span>Till All ({untilledCount})</span>
                          </button>
                        )}
                        {hasHiredWorker(farm, 'irrigation_tech') && thirstyCount > 0 && (
                          <button
                            type="button"
                            onClick={() => handleRunFarmWorker('irrigation_tech')}
                            title="Irrigation Tech: water every thirsty planted crop across your fields"
                            className="min-h-[26px] px-2 py-0.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <FarmWorkerIcon workerId="irrigation_tech" className="w-3.5 h-3.5 shrink-0" />
                            <span>Water All ({thirstyCount})</span>
                          </button>
                        )}
                        {hasHiredWorker(farm, 'field_hand') && ripeCount > 0 && (
                          <button
                            type="button"
                            onClick={() => handleRunFarmWorker('field_hand')}
                            title="Field Hand: harvest every ripe crop across your fields"
                            className="min-h-[26px] px-2 py-0.5 rounded-lg bg-[#2D5A27] hover:bg-[#23481E] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <FarmWorkerIcon workerId="field_hand" className="w-3.5 h-3.5 shrink-0" />
                            <span>Harvest All ({ripeCount})</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openFarmCrewModal('workers')}
                          title="Staff specialist Farm Crew workers based on your farm size"
                          className="shrink-0 min-h-[26px] px-2 py-0.5 rounded-lg bg-[#FFFBEB] border border-[#D97706]/50 text-[#92400E] text-[11px] font-bold hover:bg-[#FEF3C7] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap tabular-nums"
                        >
                          <Users className="w-3 h-3 text-[#B45309] shrink-0" />
                          <span>
                            {(() => {
                              const neededCrew = 1 + getWorkerStaffingOverview(farm).totalNeededSpecialists;
                              return crewCount > 0
                                ? `Crew (${crewCount}/${neededCrew})`
                                : `Hire Crew (${neededCrew})`;
                            })()}
                          </span>
                        </button>
                      </>
                    );
                  })()}
                  <button
                    type="button"
                    onClick={() => {
                      farmAudio.playSfx('click');
                      setShowToolLesson(true);
                    }}
                    className="shrink-0 min-h-[26px] px-2 py-0.5 rounded-lg bg-[#E7F3E4] border border-[#C5DFC0] text-[#263A1F] text-[11px] font-bold hover:bg-[#D5EAD0] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <HelpCircle className="w-3 h-3 text-[#2D5A27]" />
                    <span>Why?</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'animals' && (
          <AnimalsModal
            asScreen
            state={farm}
            focusedAnimal={focusedAnimal}
            effectsQueue={effectsQueue}
            onConsumeEffects={handleConsumeEffects}
            onSelectAnimal={setFocusedAnimal}
            onAction={handleAnimalAction}
            onOpenHabitat={handleOpenHabitat}
            onOpenCareHut={() => {
              farmAudio.playSfx('click');
              setOpenCareHut(true);
            }}
            onOpenMarket={() => handleSelectTab('market')}
            nowMs={nowMs}
            onAutoCareAllBarnyard={handleAutoCareAllBarnyard}
            onOpenAssistant={() => openFarmCrewModal('assistant')}
            shiftPhase={dayPhaseInfo?.phase ?? 'morning'}
            onOpenFarmBasket={() => setActiveModal('farmBasket')}
            onOpenFair={() => setActiveModal('fair')}
            bottomBanner={
              activeModal === 'none' && farm.tutorialActive ? (
                <div className="bg-[#EFE7D6] border-t border-[#DFD2B8] px-2.5 sm:px-4 py-2">
                  <TutorialGuide
                    step={farm.tutorialStep}
                    active={farm.tutorialActive}
                    onDismiss={() =>
                      setFarm((prev) => (prev ? { ...prev, tutorialActive: false } : prev))
                    }
                  />
                </div>
              ) : null
            }
          />
        )}

        {activeTab === 'market' && (
          <MarketModal
            asScreen
            state={farm}
            onSell={handleSellProduct}
            onSellAnimal={(type) => handleAnimalAction(type, 'sell')}
            onBuyCompost={handleBuyCompost}
            onBuyHorseBrush={handleBuyHorseBrush}
            onBuyScarecrow={handleBuyScarecrow}
            onOpenHorses={() => {
              if (farm.animals.horses.unlocked) {
                handleOpenHabitat('horses');
              } else {
                handleSelectTab('animals');
                setFocusedAnimal('horses');
              }
            }}
            onEnterJudging={handleEnterCountyFair}
            onClaimRibbon={handleClaimFairRibbon}
            onOpenCareHut={() => setOpenCareHut(true)}
            onOpenRodeo={() => handleOpenRodeo()}
            onEnterSeasonalContest={handleEnterSeasonalContest}
            onCraftWoolItem={handleCraftWoolItem}
            onDeliverAnimalGoods={() => handleRunFarmWorker('market_helper')}
            onOpenCrew={() => openFarmCrewModal('workers')}
            initialSubTab={marketInitialSubTab}
            highlightProduct={marketHighlightProduct}
            onClearHighlight={() => setMarketHighlightProduct(null)}
            lastSaleLesson={lastSaleLesson}
            onDismissSaleLesson={() => setLastSaleLesson(null)}
          />
        )}

        {activeTab === 'machinery' && (
          <MachineryModal
            asScreen
            state={farm}
            onBuy={handleBuyMachinery}
          />
        )}

        {activeTab === 'rewards' && (
          <FairAwardsModal
            asScreen
            state={farm}
            onEnterJudging={handleEnterCountyFair}
            onClaimRibbon={handleClaimFairRibbon}
            onOpenCareHut={() => setOpenCareHut(true)}
            onOpenRodeo={() => handleOpenRodeo()}
            onEnterSeasonalContest={handleEnterSeasonalContest}
          />
        )}

        {activeTab === 'friends' && (
          <LeaderboardModal
            asScreen
            state={farm}
            profileSummaries={profileSummaries}
            authUser={authUser}
            authBusy={authBusy}
            authNotice={authNotice}
            onSignInGoogle={() => void handleSignInGoogle()}
            onSignInGoogleRedirect={() => void handleSignInGoogleRedirect()}
            onDismissAuthNotice={() => setAuthNotice(null)}
            neighbors={friends}
            coFarmerLinks={coFarmerLinks}
            coFarmerFarms={coFarmerFarms}
            coFarmerTrades={coFarmerTrades}
            initialSubTab={coFarmersSubTab}
            initialTradeTargetKey={coFarmersTradeTargetKey}
            onAddCoFarmerByCode={handleAddCoFarmerByCode}
            onRemoveCoFarmer={handleRemoveCoFarmer}
            onVisitCoFarmerFarm={handleVisitCoFarmerFarm}
            onSwitchProfile={(profileId) => {
              flushFarmSave();
              handleSelectProfile(profileId);
            }}
            onSendTradeOffer={handleSendCoFarmerTrade}
            onAcceptTrade={handleAcceptCoFarmerTrade}
            onDeclineTrade={handleDeclineCoFarmerTrade}
            onCancelTrade={handleCancelCoFarmerTrade}
          />
        )}

        {/* TRANSIENT ACTION TOAST */}
        {toast && (
          <div className="pointer-events-none fixed top-14 right-3 z-[60] max-w-xs sm:max-w-sm rounded-xl border border-[#C9B38A] bg-[#FBF7EE] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#263A1F] shadow-lg">
            {toast}
          </div>
        )}
      </main>

      {/* GENTLE ONE-CLICK NEXT STEP DOCK — Highlights next daily step (water-crops shown as red box on Fields tab) */}
      {!farm.tutorialActive &&
        !isWaterCropsOffer &&
        dailyFlow &&
        activeModal === 'none' &&
        openHabitat === null &&
        !openCareHut &&
        seedPickerPlot === null &&
        pendingPlantPlot === null &&
        visitingShowcase === null && (
          <NextStepDock
            variant="floating"
            offer={dailyFlow.nextOffer}
            completedCount={dailyFlow.totalCompletedCount}
            totalCount={dailyFlow.totalCount}
            nextDayCountdown={nextDayClock?.shortLabel}
            gentleNudge={nudgeReason !== null}
            nudgeReason={nudgeReason}
            collapsed={nextDockCollapsed}
            onToggleCollapsed={() => setNextDockCollapsed((c) => !c)}
            onRunOffer={handleRunNextOffer}
            onCycleBreakIdea={() => setBreakIdeaOffset((o) => o + 1)}
            onDismissNudge={handleDismissNextNudge}
          />
        )}

      {/* BOTTOM CATEGORY TAB BAR — Compact Dedicated Screen per Category */}
      <nav
        aria-label="Farm Category Screens"
        className="shrink-0 z-20 border-t border-[#D5C6AA] bg-[#FBF7EE] px-1.5 sm:px-3 py-1"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-6 gap-1 sm:gap-2">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const hasWaterAlert = Boolean(tab.waterAlertCount && tab.waterAlertCount > 0);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                title={
                  hasWaterAlert
                    ? `Water ${tab.waterAlertCount} thirsty ${tab.waterAlertCount === 1 ? 'crop' : 'crops'}`
                    : undefined
                }
                className={`relative min-h-[38px] px-1.5 sm:px-3 py-1 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? hasWaterAlert
                      ? 'bg-[#2D5A27] text-white shadow-sm ring-2 ring-[#DC2626]'
                      : 'bg-[#2D5A27] text-white shadow-sm'
                    : hasWaterAlert
                    ? 'bg-[#FEF2F2] text-[#991B1B] ring-2 ring-[#DC2626] hover:bg-[#FEE2E2]'
                    : tab.tutorialHighlight
                    ? 'bg-[#FEF3C7] text-[#92400E] ring-2 ring-[#F59E0B]'
                    : 'text-[#4A3D2C] hover:bg-[#EFE7D6]'
                }`}
              >
                {hasWaterAlert && (
                  <span
                    aria-label={`${tab.waterAlertCount} crops need water`}
                    className="pointer-events-none absolute -top-2 right-0.5 z-10 inline-flex items-center gap-0.5 rounded-md bg-[#DC2626] text-white border border-white px-1.5 py-0.5 text-[10px] font-extrabold font-[var(--font-mono)] tabular-nums leading-none shadow-sm"
                  >
                    <Droplets className="w-2.5 h-2.5 shrink-0" />
                    <span>{tab.waterAlertCount}</span>
                  </span>
                )}
                <Icon
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                    isActive ? 'text-white' : hasWaterAlert ? 'text-[#DC2626]' : tab.accentClass
                  }`}
                />
                <span className="truncate">
                  {tab.label}
                  {tab.count !== undefined && (
                    <span
                      className={`ml-1 font-[var(--font-mono)] tabular-nums ${
                        isActive
                          ? 'text-[#E7F3E4]'
                          : hasWaterAlert
                          ? 'text-[#991B1B]'
                          : 'text-[#6B5B4A]'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* BOTTOM BRAND FOOTER — AyilaAcademy Inc. · Ashley Ragland · Contact Us */}
      <BrandFooterBar variant="game" onOpenContact={() => setActiveModal('contact')} />

      {/* TRANSIENT OVERLAY MODALS */}
      {activeModal === 'almanac' && (
        <AlmanacModal state={farm} onClose={() => setActiveModal('none')} />
      )}

      {activeModal === 'fair' && (
        <FairAwardsModal
          state={farm}
          onEnterJudging={handleEnterCountyFair}
          onClaimRibbon={handleClaimFairRibbon}
          onOpenCareHut={() => setOpenCareHut(true)}
          onOpenRodeo={() => handleOpenRodeo()}
          onEnterSeasonalContest={handleEnterSeasonalContest}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'farmBasket' && (
        <FarmBasketModal
          state={farm}
          currentShift={dayPhaseInfo?.phase ?? 'morning'}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'barnAssistant' && (
        <BarnAssistantModal
          state={farm}
          initialTab={crewInitialTab}
          onHireOrUpgrade={handleHireOrUpgradeAssistant}
          onSaveLook={handleSaveAssistantLook}
          onSaveWorkerProfile={handleSaveWorkerProfile}
          onHireWorker={handleHireFarmWorker}
          onRunWorker={handleRunFarmWorker}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'rodeo' && (
        <HorseRodeoModal
          state={farm}
          initialHorseIndex={rodeoInitialHorseIndex}
          onFinishRun={handleFinishRodeoRun}
          onClose={() => setActiveModal('none')}
          nextStepBanner={overlayNextStepBanner}
        />
      )}

      {activeModal === 'bullRiding' && (
        <BullRidingModal
          state={farm}
          initialBullIndex={bullRidingInitialIndex}
          onRecordRun={handleFinishBullRideRun}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'dayReport' && farm.lastReport && (
        <DayReportModal
          report={farm.lastReport}
          tomorrowWeather={farm.tomorrowWeather}
          onOpenCareHut={() => setOpenCareHut(true)}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'pause' && (
        <PauseModal
          activeProfile={farm.profile}
          activeProfileLabel={`Profile: ${farm.profile.farmerName} · ${farm.profile.farmName}`}
          initialEditTab={pauseInitialEditTab}
          nextDayCountdown={nextDayClock?.shortLabel}
          musicEnabled={musicEnabled}
          sfxEnabled={sfxEnabled}
          tutorialActive={farm.tutorialActive}
          cloudAccountLabel={authUser ? authUser.displayName || authUser.email : null}
          authBusy={authBusy}
          authNotice={authNotice}
          cloudSyncBusy={cloudSyncBusy}
          cloudSyncSummary={cloudSyncSummary}
          isOwnerAdmin={isOwnerAdmin}
          onUpdateProfile={(updates) => handleUpdateProfile(farm.profile.id, updates)}
          onToggleMusic={handleToggleMusic}
          onToggleSfx={handleToggleSfx}
          onRestartTutorial={() => {
            setFarm((prev) => (prev ? { ...prev, tutorialActive: true, tutorialStep: 0 } : prev));
            setActiveTab('fields');
            setPauseInitialEditTab(undefined);
            setActiveModal('none');
          }}
          onSignInGoogle={() => void handleSignInGoogle()}
          onSignInGoogleRedirect={() => void handleSignInGoogleRedirect()}
          onDismissAuthNotice={() => setAuthNotice(null)}
          onSignOutGoogle={() => void handleSignOutGoogle()}
          onSyncCloudNow={authUser ? () => void runCloudSync(authUser, true) : undefined}
          onExportBackupCode={() => exportFarmBackupCode(farm)}
          onImportBackupCode={handleImportBackupCode}
          onOpenVisitors={() => {
            setPauseInitialEditTab(undefined);
            setActiveModal('visitors');
          }}
          onOpenContact={() => {
            setPauseInitialEditTab(undefined);
            setActiveModal('contact');
          }}
          onReturnTitle={() => {
            flushFarmSave(farm);
            refreshProfiles();
            setFieldUndoStack([]);
            tabHistoryRef.current = [];
            setPauseInitialEditTab(undefined);
            setActiveModal('none');
            setScreen('TITLE');
          }}
          onResume={() => {
            setPauseInitialEditTab(undefined);
            setActiveModal('none');
          }}
        />
      )}

      {seedPickerPlot !== null && farm.plots[seedPickerPlot] && (() => {
        const tractorTier = getMachineryTier(farm, 'tractor');
        const clickedPlot = farm.plots[seedPickerPlot];
        const batchCount =
          tractorTier >= 2
            ? farm.plots.filter(
                (p) =>
                  Math.floor(p.id / PLOTS_PER_FIELD) === Math.floor(seedPickerPlot / PLOTS_PER_FIELD) &&
                  p.stage === 'tilled'
              ).length
            : tractorTier === 1
            ? farm.plots.filter((p) => p.row === clickedPlot.row && p.stage === 'tilled').length
            : 1;
        return (
          <SeedPickerModal
            season={farm.season}
            hasGreenhouse={farm.machinery.greenhouse}
            hasTractor={tractorTier >= 1}
            tractorScope={tractorTier >= 2 ? 'field' : tractorTier === 1 ? 'row' : 'plot'}
            plotCount={batchCount}
            coins={farm.coins}
            selectedCrop={farm.selectedCrop}
            crops={seasonCrops}
            onPickCrop={handlePickSeedForPlot}
            onClose={() => setSeedPickerPlot(null)}
          />
        );
      })()}

      {pendingPlantPlot !== null && (
        <DigAndPlantModal
          crop={CROPS[pendingPlantCrop ?? farm.selectedCrop]}
          plotNumber={pendingPlantPlot}
          onComplete={handleCompleteDigAndPlant}
          onCancel={() => {
            setPendingPlantPlot(null);
            setPendingPlantCrop(null);
          }}
        />
      )}

      {openHabitat === 'chickens' && farm.animals.chickens.unlocked && (
        <HenHouseScreen
          state={farm}
          nowMs={nowMs}
          onGrabEggs={handleGrabHenHouseEggs}
          onCareIndividualHen={handleCareIndividualHen}
          onBreedChick={() => handleBreedAnimal('chickens')}
          onCareForBaby={(babyId, action) => handleCareForBaby('chickens', babyId, action)}
          onAdoptHen={() => handleAnimalAction('chickens', 'buy')}
          onUpgradePen={() => handleUpgradePen('chickens')}
          onOpenCareHut={() => setOpenCareHut(true)}
          onAutoCarePen={() => handleAutoCarePen('chickens')}
          onOpenAssistant={() => openFarmCrewModal('assistant')}
          onGoToMarket={() => handleOpenMarketWithProduct('eggs')}
          onGoToFields={handleGoToFieldsFromAnywhere}
          onClose={() => {
            setOpenHabitat(null);
            setHabitatAnimalIndex(null);
          }}
          nextStepBanner={overlayNextStepBanner}
        />
      )}

      {openHabitat &&
        openHabitat !== 'chickens' &&
        farm.animals[openHabitat].unlocked && (
          <AnimalHabitatScreen
            state={farm}
            nowMs={nowMs}
            habitatType={openHabitat}
            initialAnimalIndex={habitatAnimalIndex}
            onCompleteCowMilk={handleCompleteMilkCow}
            onCompleteGoatMilk={handleCompleteMilkGoat}
            onCompleteSheepShear={handleCompleteShearSheep}
            onCompleteHorseGroom={handleCompleteGroomHorse}
            onCompletePigBristle={handleCompletePigBristle}
            onCraftHorseBrush={handleCraftHorseBrush}
            onBuyHorseBrush={handleBuyHorseBrush}
            onShovelHorseManure={handleShovelHorseManure}
            onMakeManureCompostSoil={handleMakeManureCompostSoil}
            onCompleteSheepdogPlay={handleCompleteSheepdogPlay}
            onCollectDuckEgg={handleCollectDuckEgg}
            onPatrolWithOwl={handlePatrolWithOwl}
            onIndividualCareAction={(idx, action) =>
              handleCareIndividualAnimal(openHabitat, idx, action)
            }
            onCraftWoolItem={handleCraftWoolItem}
            onBreedAnimal={() => handleBreedAnimal(openHabitat)}
            onCareForBaby={(babyId, action) => handleCareForBaby(openHabitat, babyId, action)}
            onCareAction={(action) => handleAnimalAction(openHabitat, action)}
            onUpgradePen={() => handleUpgradePen(openHabitat)}
            onSwitchHabitat={(target) => handleOpenHabitat(target)}
            onOpenCareHut={() => setOpenCareHut(true)}
            onAutoCarePen={() => handleAutoCarePen(openHabitat)}
            onRunFarrierPrep={() => handleRunFarmWorker('shearer_farrier')}
            onOpenAssistant={() => openFarmCrewModal('assistant')}
            onOpenRodeo={(idx) => handleOpenRodeo(idx)}
            onOpenBullRiding={(idx) => handleOpenBullRiding(idx)}
            onGoToMarket={(productId) => handleOpenMarketWithProduct(productId)}
            onGoToFields={handleGoToFieldsFromAnywhere}
            onClose={() => {
              setOpenHabitat(null);
              setHabitatAnimalIndex(null);
            }}
            nextStepBanner={overlayNextStepBanner}
          />
        )}

      {openCareHut && (
        <AnimalCareHutScreen
          state={farm}
          onTreatAnimal={handleTreatAnimalInHut}
          onVisitHabitat={(animalType, idx) => {
            setActiveTab('animals');
            handleOpenHabitat(animalType, idx);
          }}
          onRunFarmVet={() => handleRunFarmWorker('farm_vet')}
          onOpenCrew={() => openFarmCrewModal('workers')}
          onGoToFields={handleGoToFieldsFromAnywhere}
          onClose={() => setOpenCareHut(false)}
        />
      )}

      {showToolLesson && (
        <ToolLessonModal
          selectedTool={farm.selectedTool}
          onSelectTool={(tool) => {
            farmAudio.playSfx('click');
            setFarm((prev) => (prev ? { ...prev, selectedTool: tool } : prev));
          }}
          onClose={() => setShowToolLesson(false)}
        />
      )}

      {activeModal === 'contact' && (
        <ContactUsModal
          defaultSenderName={farm.profile.farmerName}
          farmContext={farmContextLabel}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'visitors' && isOwnerAdmin && (
        <VisitorInsightsModal user={authUser} onClose={() => setActiveModal('none')} />
      )}

      {visitingShowcase && (
        <CoFarmerFarmVisitModal
          showcase={visitingShowcase}
          alreadyGiftedToday={giftedTodayTargetKeys.has(visitingShowcase.farmKey)}
          canLeaveGift={Boolean(authUser?.emailVerified && farm)}
          onLeaveGiftBox={(giftType) => handleLeaveCoFarmerGiftBox(visitingShowcase, giftType)}
          onClose={() => setVisitingCoFarmerKey(null)}
          onOpenTrade={(farmKey) => {
            setVisitingCoFarmerKey(null);
            setCoFarmersTradeTargetKey(farmKey);
            setCoFarmersSubTab('trades');
            setActiveTab('friends');
          }}
        />
      )}

      <OfflineTravelNotice />
    </div>
  );
}
