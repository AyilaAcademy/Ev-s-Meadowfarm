import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, isOwnerAdminUser, OperationType } from '../firebase';
import { normalizeLoadedFarmForSync } from './engine';
import { FARMER_AVATAR_IDS, FarmerProfile, FarmState, Season } from './types';

const VALID_AVATARS: readonly FarmerProfile['avatarId'][] = FARMER_AVATAR_IDS;
const VALID_SEASONS: Season[] = ['Spring', 'Summer', 'Autumn', 'Winter'];

const VISITOR_KEY_STORAGE = 'evs_meadowfarm_visitor_key_v1';
const SESSION_VISIT_LOGGED_KEY = 'evs_meadowfarm_visit_logged_v1';

const ensuredUserDocs = new Set<string>();
const knownCloudFarmIdsByUser = new Map<string, Set<string>>();

function isOfflineError(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    msg.includes('offline') ||
    msg.includes('network') ||
    msg.includes('unavailable') ||
    msg.includes('failed to fetch')
  );
}

export function sanitizeFirestoreId(raw: string, fallbackPrefix = 'player'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 120);
  if (cleaned.length >= 1) return cleaned;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

function stripUndefinedDeep<T>(value: T): T {
  if (value === null || value === undefined) return value;
  if (typeof value === 'number') {
    return (Number.isFinite(value) ? value : 0) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    Object.entries(value as Record<string, unknown>).forEach(([k, v]) => {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    });
    return out as T;
  }
  return value;
}

function getLocalDayKey(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  const width = window.innerWidth || 1024;
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (width >= 640 && width < 1024 && 'ontouchstart' in window)) {
    return 'tablet';
  }
  if (/Mobi|Android|iPhone|iPod/i.test(ua) || width < 640) {
    return 'mobile';
  }
  return 'desktop';
}

function getSafeDisplayName(user: User): string {
  const raw = (user.displayName || '').trim();
  if (raw.length >= 1) return raw.slice(0, 80);
  return 'Meadowfarm Player';
}

export async function ensureUserAccountDoc(user: User, profileCount: number): Promise<void> {
  if (!user.emailVerified) return;
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const safeCount = Math.max(0, Math.min(50, Math.round(profileCount)));
  const displayName = getSafeDisplayName(user);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        ownerId: user.uid,
        displayName,
        profileCount: safeCount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName,
        profileCount: safeCount,
        updatedAt: serverTimestamp(),
      });
    }
    ensuredUserDocs.add(user.uid);
  } catch (error) {
    if (isOfflineError(error)) return;
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function buildValidatedFarmFields(user: User, state: FarmState, lastPlayedAt: number) {
  const profileId = sanitizeFirestoreId(state.profile.id, 'farm');
  const farmerName = (state.profile.farmerName || 'Farmer').trim().slice(0, 40) || 'Farmer';
  const farmName = (state.profile.farmName || `${farmerName}'s Farm`).trim().slice(0, 60) || 'Meadowfarm';
  const avatarId = VALID_AVATARS.includes(state.profile.avatarId)
    ? state.profile.avatarId
    : 'sunflower';
  const season = VALID_SEASONS.includes(state.season) ? state.season : 'Spring';
  const day = Math.max(1, Math.min(30, Math.round(state.day || 1)));
  const year = Math.max(1, Math.min(999, Math.round(state.year || 1)));
  const level = Math.max(1, Math.min(100, Math.round(state.level || 1)));
  const coins = Math.max(0, Math.min(100000000, Number.isFinite(state.coins) ? Math.round(state.coins) : 0));
  const safePlayedAt = Math.max(0, Math.round(lastPlayedAt || Date.now()));

  const cleanState: FarmState = stripUndefinedDeep({
    ...state,
    profile: {
      ...state.profile,
      id: profileId,
      farmerName,
      farmName,
      avatarId,
      isGuest: false,
    },
  });

  return {
    ownerId: user.uid,
    profileId,
    farmerName,
    farmName,
    avatarId,
    season,
    day,
    year,
    level,
    coins,
    lastPlayedAt: safePlayedAt,
    farmData: cleanState,
  };
}

export async function saveFarmProfileToCloud(
  user: User,
  state: FarmState,
  lastPlayedAt = Date.now(),
  totalLocalProfiles = 1
): Promise<boolean> {
  if (!user.emailVerified) return false;
  if (!ensuredUserDocs.has(user.uid)) {
    await ensureUserAccountDoc(user, totalLocalProfiles);
  }

  const fields = buildValidatedFarmFields(user, state, lastPlayedAt);
  const path = `users/${user.uid}/farms/${fields.profileId}`;
  const farmRef = doc(db, 'users', user.uid, 'farms', fields.profileId);

  let knownSet = knownCloudFarmIdsByUser.get(user.uid);
  if (!knownSet) {
    knownSet = new Set<string>();
    knownCloudFarmIdsByUser.set(user.uid, knownSet);
  }

  try {
    let existsInCloud = knownSet.has(fields.profileId);
    if (!existsInCloud) {
      const existingSnap = await getDoc(farmRef);
      existsInCloud = existingSnap.exists();
      if (existsInCloud) {
        knownSet.add(fields.profileId);
      }
    }

    if (existsInCloud) {
      await updateDoc(farmRef, {
        farmerName: fields.farmerName,
        farmName: fields.farmName,
        avatarId: fields.avatarId,
        season: fields.season,
        day: fields.day,
        year: fields.year,
        level: fields.level,
        coins: fields.coins,
        lastPlayedAt: fields.lastPlayedAt,
        farmData: fields.farmData,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(farmRef, {
        ...fields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      knownSet.add(fields.profileId);
    }
    return true;
  } catch (error) {
    if (isOfflineError(error)) return false;
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFarmProfileFromCloud(
  user: User,
  profileId: string,
  remainingProfileCount: number
): Promise<void> {
  if (!user.emailVerified) return;
  const safeId = sanitizeFirestoreId(profileId, 'farm');
  const path = `users/${user.uid}/farms/${safeId}`;
  try {
    if (!ensuredUserDocs.has(user.uid)) {
      await ensureUserAccountDoc(user, remainingProfileCount);
    }
    await deleteDoc(doc(db, 'users', user.uid, 'farms', safeId));
    knownCloudFarmIdsByUser.get(user.uid)?.delete(safeId);
    await ensureUserAccountDoc(user, remainingProfileCount);
  } catch (error) {
    if (isOfflineError(error)) return;
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncUserFarmsWithCloud(
  user: User,
  localRecords: Record<string, { state: FarmState; lastPlayedAt: number }>
): Promise<Record<string, { state: FarmState; lastPlayedAt: number }>> {
  if (!user.emailVerified) return localRecords;

  await ensureUserAccountDoc(user, Object.keys(localRecords).length);

  const listPath = `users/${user.uid}/farms`;
  const merged: Record<string, { state: FarmState; lastPlayedAt: number }> = { ...localRecords };
  const cloudTimestamps = new Map<string, number>();

  let knownSet = knownCloudFarmIdsByUser.get(user.uid);
  if (!knownSet) {
    knownSet = new Set<string>();
    knownCloudFarmIdsByUser.set(user.uid, knownSet);
  }

  try {
    const q = query(
      collection(db, 'users', user.uid, 'farms'),
      where('ownerId', '==', user.uid)
    );
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const id = typeof data.profileId === 'string' ? data.profileId : docSnap.id;
      const cloudLastPlayed =
        typeof data.lastPlayedAt === 'number' && Number.isFinite(data.lastPlayedAt)
          ? data.lastPlayedAt
          : 0;
      knownSet!.add(id);
      cloudTimestamps.set(id, cloudLastPlayed);

      const rawFarm = data.farmData as FarmState | undefined;
      if (rawFarm && Array.isArray(rawFarm.plots) && rawFarm.plots.length > 0) {
        const hydrated = normalizeLoadedFarmForSync(rawFarm);
        const localRec = merged[id];
        if (!localRec || cloudLastPlayed >= localRec.lastPlayedAt) {
          merged[id] = {
            state: {
              ...hydrated,
              profile: {
                ...hydrated.profile,
                id,
                isGuest: false,
              },
            },
            lastPlayedAt: cloudLastPlayed || Date.now(),
          };
        }
      }
    });
  } catch (error) {
    if (isOfflineError(error)) return merged;
    handleFirestoreError(error, OperationType.LIST, listPath);
  }

  // Push any local-only or newer local saves up to the user's cloud account
  const totalCount = Object.keys(merged).length;
  for (const [id, rec] of Object.entries(merged)) {
    const cloudTs = cloudTimestamps.get(id);
    if (cloudTs === undefined || rec.lastPlayedAt > cloudTs) {
      await saveFarmProfileToCloud(user, rec.state, rec.lastPlayedAt, totalCount);
    }
  }

  await ensureUserAccountDoc(user, totalCount);
  return merged;
}

export async function recordAnonymousVisit(isSignedIn: boolean): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    if (sessionStorage.getItem(SESSION_VISIT_LOGGED_KEY) === '1') {
      return;
    }
  } catch {
    // Continue if sessionStorage is unavailable
  }

  let visitorKey = '';
  let isReturning = false;
  try {
    const existing = localStorage.getItem(VISITOR_KEY_STORAGE);
    if (existing && /^[a-zA-Z0-9_\-]{8,64}$/.test(existing)) {
      visitorKey = existing;
      isReturning = true;
    } else {
      visitorKey = `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(VISITOR_KEY_STORAGE, visitorKey);
      isReturning = false;
    }
  } catch {
    visitorKey = `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  const visitId = `visit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `visits/${visitId}`;

  try {
    await setDoc(doc(db, 'visits', visitId), {
      visitId,
      visitorKey,
      dayKey: getLocalDayKey(),
      deviceType: detectDeviceType(),
      isReturning,
      isSignedIn: Boolean(isSignedIn),
      createdAt: serverTimestamp(),
    });
    try {
      sessionStorage.setItem(SESSION_VISIT_LOGGED_KEY, '1');
    } catch {
      // Ignore sessionStorage errors
    }
  } catch (error) {
    if (isOfflineError(error)) return;
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface VisitLogEntry {
  visitId: string;
  visitorKey: string;
  dayKey: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  isReturning: boolean;
  isSignedIn: boolean;
  createdAtMs: number;
}

export interface DailyVisitBucket {
  dayKey: string;
  label: string;
  count: number;
}

export interface OwnerVisitorInsights {
  totalVisits: number;
  visitsToday: number;
  uniqueVisitors: number;
  returningVisits: number;
  signedInVisits: number;
  syncedAccountsCount: number;
  deviceCounts: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
  dailySeries: DailyVisitBucket[];
  recentVisits: VisitLogEntry[];
}

export async function fetchOwnerVisitorInsights(user: User | null): Promise<OwnerVisitorInsights | null> {
  if (!isOwnerAdminUser(user)) return null;

  const visits: VisitLogEntry[] = [];
  const visitsPath = 'visits';
  try {
    const q = query(collection(db, visitsPath), orderBy('createdAt', 'desc'), limit(500));
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt as Timestamp | undefined;
      visits.push({
        visitId: typeof d.visitId === 'string' ? d.visitId : docSnap.id,
        visitorKey: typeof d.visitorKey === 'string' ? d.visitorKey : 'unknown',
        dayKey: typeof d.dayKey === 'string' ? d.dayKey : getLocalDayKey(),
        deviceType:
          d.deviceType === 'mobile' || d.deviceType === 'tablet' || d.deviceType === 'desktop'
            ? d.deviceType
            : 'desktop',
        isReturning: Boolean(d.isReturning),
        isSignedIn: Boolean(d.isSignedIn),
        createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, visitsPath);
  }

  let syncedAccountsCount = 0;
  const usersPath = 'users';
  try {
    const usersSnap = await getDocs(query(collection(db, usersPath), limit(200)));
    syncedAccountsCount = usersSnap.size;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, usersPath);
  }

  const todayKey = getLocalDayKey();
  const uniqueKeys = new Set<string>();
  let visitsToday = 0;
  let returningVisits = 0;
  let signedInVisits = 0;
  const deviceCounts = { mobile: 0, tablet: 0, desktop: 0 };
  const dayCounts = new Map<string, number>();

  visits.forEach((v) => {
    uniqueKeys.add(v.visitorKey);
    if (v.dayKey === todayKey) visitsToday++;
    if (v.isReturning) returningVisits++;
    if (v.isSignedIn) signedInVisits++;
    deviceCounts[v.deviceType]++;
    dayCounts.set(v.dayKey, (dayCounts.get(v.dayKey) ?? 0) + 1);
  });

  // Build last 7 calendar days series
  const dailySeries: DailyVisitBucket[] = [];
  const weekdayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dk = getLocalDayKey(d);
    dailySeries.push({
      dayKey: dk,
      label: i === 0 ? 'Today' : weekdayFmt.format(d),
      count: dayCounts.get(dk) ?? 0,
    });
  }

  return {
    totalVisits: visits.length,
    visitsToday,
    uniqueVisitors: uniqueKeys.size,
    returningVisits,
    signedInVisits,
    syncedAccountsCount,
    deviceCounts,
    dailySeries,
    recentVisits: visits.slice(0, 40),
  };
}
