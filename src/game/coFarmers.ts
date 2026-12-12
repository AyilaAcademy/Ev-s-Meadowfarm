import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { sanitizeFirestoreId } from './cloudSync';
import {
  AnimalPenState,
  AnimalType,
  CoFarmerFarmShowcase,
  CoFarmerFarmSnapshot,
  CoFarmerGiftRecord,
  CoFarmerGiftStatus,
  CoFarmerGiftType,
  CoFarmerLinkRecord,
  CoFarmerOfferKind,
  CoFarmerRequestKind,
  CoFarmerTradeRecord,
  CoFarmerTradeStatus,
  FarmerProfile,
  FarmState,
  MachineryId,
  PlotState,
  ProductId,
  RawCoFarmerLinkDoc,
  Season,
  FARMER_AVATAR_IDS,
  Weather,
} from './types';
import {
  buildPlayerLeaderboardEntry,
  createInitialAnimals,
  createInitialBarn,
  createInitialFarmState,
  normalizeLoadedFarmForSync,
} from './engine';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const HASH_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyz';
const CO_FARMER_CODE_REGEX = /^CF-[A-Z0-9]{6}$/;

function sanitizeString(value: unknown, fallback: string, maxLen: number): string {
  const cleaned = typeof value === 'string' ? value.trim() : '';
  return (cleaned || fallback).slice(0, maxLen);
}

function sanitizeAvatarId(value: unknown): FarmerProfile['avatarId'] {
  if (
    typeof value === 'string' &&
    FARMER_AVATAR_IDS.includes(value as FarmerProfile['avatarId'])
  ) {
    return value as FarmerProfile['avatarId'];
  }
  return 'sunflower';
}

function sanitizeSeason(value: unknown): Season {
  if (value === 'Spring' || value === 'Summer' || value === 'Autumn' || value === 'Winter') {
    return value;
  }
  return 'Spring';
}

function sanitizeWeather(value: unknown): Weather {
  if (
    value === 'Sunny' ||
    value === 'Partly Cloudy' ||
    value === 'Rainy' ||
    value === 'Warm Breeze' ||
    value === 'Crisp Frost'
  ) {
    return value;
  }
  return 'Sunny';
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : fallback;
  return Math.max(min, Math.min(max, n));
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        out[key] = stripUndefinedDeep(val);
      }
    }
    return out as T;
  }
  return value;
}

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  if (
    val &&
    typeof val === 'object' &&
    'toMillis' in val &&
    typeof (val as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

function isOfflineFirestoreError(err: unknown): boolean {
  const code = (err as { code?: string })?.code ?? '';
  const msg = err instanceof Error ? err.message : String(err);
  return (
    code === 'unavailable' ||
    code === 'failed-precondition' ||
    msg.toLowerCase().includes('offline') ||
    msg.toLowerCase().includes('network')
  );
}

/**
 * Produces a deterministic 10-character lowercase alphanumeric hash for a profileId.
 * Combined with the Google Auth UID as `${uid}-${hash}`, every individual farmer profile
 * (e.g. KK and Eva sharing one Google account) gets its own isolated showcase & links.
 */
function hashProfileId10(profileId: string): string {
  const safe = sanitizeFirestoreId(profileId, 'farm');
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b1;
  for (let i = 0; i < safe.length; i++) {
    const c = safe.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= (c + i * 37) & 0xff;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  let out = '';
  let seed = h1;
  for (let i = 0; i < 10; i++) {
    if (i === 5) seed = h2;
    out += HASH_ALPHABET[seed % HASH_ALPHABET.length];
    seed = (Math.floor(seed / HASH_ALPHABET.length) ^ ((i + 1) * 193)) >>> 0;
  }
  return out;
}

/**
 * Unique, deterministic per-profile Co-Farmer Farm Key (`<uid>-<10charHash>`).
 * Never contains `__`, guaranteeing safe splitting in link/access IDs.
 */
export function getCoFarmerFarmKey(uid: string, profileId: string): string {
  return `${uid}-${hashProfileId10(profileId)}`;
}

/**
 * Deterministically derives a unique, human-friendly Co-Farmer Code (e.g. CF-7K4M9P)
 * for an individual farmer profile (`uid` + `profileId`), so family members sharing
 * one Google account (like KK and Eva) each have their own distinct code!
 */
export function getCoFarmerCodeForFarm(uid: string, profileId: string): string {
  const input = `${uid}:${sanitizeFirestoreId(profileId, 'farm')}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b1;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= (c + i * 31) & 0xff;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  let suffix = '';
  let seed = h1;
  for (let i = 0; i < 6; i++) {
    if (i === 3) seed = h2;
    suffix += CODE_ALPHABET[seed % CODE_ALPHABET.length];
    seed = (Math.floor(seed / CODE_ALPHABET.length) ^ ((i + 1) * 137)) >>> 0;
  }
  return `CF-${suffix}`;
}

export function normalizeCoFarmerCodeInput(raw: string): string {
  const trimmed = raw.trim().toUpperCase().replace(/\s+/g, '');
  if (trimmed.startsWith('CF-')) {
    return trimmed;
  }
  if (/^[A-Z0-9]{6}$/.test(trimmed)) {
    return `CF-${trimmed}`;
  }
  return trimmed;
}

export function isValidCoFarmerCode(code: string): boolean {
  return CO_FARMER_CODE_REGEX.test(code);
}

export function getSortedLinkId(farmKey1: string, farmKey2: string): string {
  return farmKey1 < farmKey2 ? `${farmKey1}__${farmKey2}` : `${farmKey2}__${farmKey1}`;
}

export function toProfileCoFarmerLinks(
  rawLinks: RawCoFarmerLinkDoc[],
  activeFarmKey: string
): CoFarmerLinkRecord[] {
  if (!activeFarmKey) return [];
  const results: CoFarmerLinkRecord[] = [];
  for (const d of rawLinks) {
    if (d.memberAFarmKey !== activeFarmKey && d.memberBFarmKey !== activeFarmKey) {
      continue;
    }
    const iAmA = d.memberAFarmKey === activeFarmKey;
    results.push({
      linkId: d.linkId,
      memberFarmKeys: d.memberFarmKeys,
      memberOwnerIds: d.memberOwnerIds,
      initiatorOwnerId: d.initiatorOwnerId,
      initiatorFarmKey: d.initiatorFarmKey,
      coFarmerFarmKey: iAmA ? d.memberBFarmKey : d.memberAFarmKey,
      coFarmerOwnerId: iAmA ? d.memberBOwnerId : d.memberAOwnerId,
      coFarmerProfileId: iAmA ? d.memberBProfileId : d.memberAProfileId,
      coFarmerCode: iAmA ? d.memberBCode : d.memberACode,
      coFarmerName: iAmA ? d.memberBFarmerName : d.memberAFarmerName,
      coFarmName: iAmA ? d.memberBFarmName : d.memberAFarmName,
      coFarmerAvatarId: iAmA ? d.memberBAvatarId : d.memberAAvatarId,
      status: 'active',
    });
  }
  return results;
}

export function buildCoFarmerFarmSnapshot(farm: FarmState): CoFarmerFarmSnapshot {
  return stripUndefinedDeep({
    profile: {
      id: sanitizeFirestoreId(farm.profile.id, 'farm'),
      farmerName: sanitizeString(farm.profile.farmerName, 'Farmer', 40),
      farmName: sanitizeString(farm.profile.farmName, 'Meadowfarm', 60),
      avatarId: sanitizeAvatarId(farm.profile.avatarId),
    },
    season: sanitizeSeason(farm.season),
    day: clampInt(farm.day, 1, 30, 1),
    year: clampInt(farm.year, 1, 999, 1),
    weather: sanitizeWeather(farm.weather),
    level: clampInt(farm.level, 1, 100, 1),
    plots: farm.plots,
    animals: farm.animals,
    machinery: farm.machinery,
    ...(farm.machineryTiers ? { machineryTiers: farm.machineryTiers } : {}),
    barn: farm.barn,
    scarecrows: clampInt(farm.scarecrows, 0, 50, 0),
    ...(farm.farmAssistant && farm.farmAssistant.tier > 0 ? { farmAssistant: farm.farmAssistant } : {}),
  });
}

/**
 * Hydrates a visited Co-Farmer's read-only FarmSnapshot into a renderable FarmState
 * for <FarmCanvas readOnly />. Never persisted or mutated.
 */
export function hydrateReadOnlyVisitedFarmState(showcase: CoFarmerFarmShowcase): FarmState {
  const base = createInitialFarmState(
    showcase.farmSnapshot?.profile ?? {
      id: showcase.profileId,
      farmerName: showcase.farmerName,
      farmName: showcase.farmName,
      avatarId: showcase.avatarId,
    }
  );

  const snap = showcase.farmSnapshot;
  const merged: FarmState = {
    ...base,
    profile: snap?.profile ?? base.profile,
    season: sanitizeSeason(snap?.season ?? showcase.season),
    day: clampInt(snap?.day ?? showcase.day, 1, 30, 1),
    year: clampInt(snap?.year ?? showcase.year, 1, 999, 1),
    weather: sanitizeWeather(snap?.weather ?? showcase.weather),
    level: clampInt(snap?.level ?? showcase.level, 1, 100, 1),
    plots: Array.isArray(snap?.plots) && snap.plots.length > 0 ? (snap.plots as PlotState[]) : base.plots,
    animals: (snap?.animals ?? createInitialAnimals()) as Record<AnimalType, AnimalPenState>,
    machinery: {
      ...base.machinery,
      ...(snap?.machinery ?? {}),
    } as Record<MachineryId, boolean>,
    machineryTiers: snap?.machineryTiers,
    barn: (snap?.barn ?? createInitialBarn()) as Record<ProductId, number>,
    scarecrows: clampInt(snap?.scarecrows, 0, 50, 0),
    ...(snap?.farmAssistant ? { farmAssistant: snap.farmAssistant } : {}),
    tutorialActive: false,
    tutorialStep: 8,
    lastReport: null,
  };

  return normalizeLoadedFarmForSync(merged);
}

/**
 * Publishes or updates ONE individual farmer profile's Co-Farmer code lookup
 * (/farmCoFarmerCodes/{code}) and independent live showcase (/farmCoFarmerShowcases/{farmKey}).
 * Never overwrites sibling profiles saved under the same Google account.
 */
export async function publishCoFarmerPresence(user: User, farm: FarmState): Promise<string | null> {
  if (!user.emailVerified) return null;

  const profileId = sanitizeFirestoreId(farm.profile.id, 'farm');
  const farmKey = getCoFarmerFarmKey(user.uid, profileId);
  const code = getCoFarmerCodeForFarm(user.uid, profileId);
  const farmerName = sanitizeString(farm.profile.farmerName, 'Farmer', 40);
  const farmName = sanitizeString(farm.profile.farmName, 'Meadowfarm', 60);
  const avatarId = sanitizeAvatarId(farm.profile.avatarId);
  const entry = buildPlayerLeaderboardEntry(farm);
  const snapshot = buildCoFarmerFarmSnapshot(farm);

  const codePath = `farmCoFarmerCodes/${code}`;
  const codeRef = doc(db, 'farmCoFarmerCodes', code);

  try {
    const existingCode = await getDoc(codeRef);
    if (existingCode.exists()) {
      const existingData = existingCode.data() as Record<string, unknown>;
      // Only update if this code belongs to our exact farmKey
      if (existingData.ownerId === user.uid && existingData.farmKey === farmKey) {
        await updateDoc(codeRef, {
          farmerName,
          farmName,
          avatarId,
          updatedAt: serverTimestamp(),
        });
      }
    } else {
      await setDoc(codeRef, {
        code,
        ownerId: user.uid,
        profileId,
        farmKey,
        farmerName,
        farmName,
        avatarId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    if (isOfflineFirestoreError(err)) return code;
    handleFirestoreError(err, OperationType.WRITE, codePath);
  }

  const farmPath = `farmCoFarmerShowcases/${farmKey}`;
  const farmRef = doc(db, 'farmCoFarmerShowcases', farmKey);

  const mutableFields = {
    farmerName,
    farmName,
    avatarId,
    season: sanitizeSeason(farm.season),
    day: clampInt(farm.day, 1, 30, 1),
    year: clampInt(farm.year, 1, 999, 1),
    weather: sanitizeWeather(farm.weather),
    level: clampInt(farm.level, 1, 100, 1),
    score: clampInt(entry.score, 0, 100000000, 0),
    cropsHarvested: clampInt(entry.cropsHarvested, 0, 10000000, 0),
    machinesUnlocked: clampInt(entry.machinesUnlocked, 0, 20, 0),
    animalsOwned: clampInt(entry.animalsOwned, 0, 500, 0),
    dayLabel: sanitizeString(entry.dayLabel, 'Spring Day 1, Yr 1', 40),
    farmSnapshot: snapshot,
    updatedAt: serverTimestamp(),
  };

  try {
    const existingFarm = await getDoc(farmRef);
    if (existingFarm.exists()) {
      await updateDoc(farmRef, mutableFields);
    } else {
      await setDoc(farmRef, {
        farmKey,
        ownerId: user.uid,
        profileId,
        coFarmerCode: code,
        ...mutableFields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    if (isOfflineFirestoreError(err)) return code;
    handleFirestoreError(err, OperationType.WRITE, farmPath);
  }

  return code;
}

/**
 * Publishes every saved profile under the signed-in Google account so every family
 * member's code (e.g., both KK and Eva) is immediately live and connectable!
 */
export async function publishAllProfilesCoFarmerPresence(
  user: User,
  records: Record<string, { state: FarmState; lastPlayedAt: number }>
): Promise<void> {
  if (!user.emailVerified) return;
  for (const rec of Object.values(records)) {
    try {
      await publishCoFarmerPresence(user, rec.state);
    } catch (err) {
      console.error('Background Co-Farmer publish skipped for profile:', rec.state.profile.id, err);
    }
  }
}

/**
 * Adds a Co-Farmer profile by its unique CF-XXXXXX code and creates a single atomic
 * bidirectional link + cross-account read-access grants so BOTH profiles immediately see each other!
 */
export async function addCoFarmerByCode(
  user: User,
  currentFarm: FarmState,
  rawCode: string
): Promise<{ ok: boolean; message: string; coFarmerName?: string }> {
  if (!user.emailVerified) {
    return { ok: false, message: 'Please sign in with a verified Google account first.' };
  }

  const trimmed = rawCode.trim();
  if (trimmed.toUpperCase().startsWith('FARM-')) {
    return {
      ok: false,
      message:
        'That is an older offline Farm Code. Ask your Co-Farmer to open the Co-Farmers tab and copy their short CF-... code!',
    };
  }

  const normalized = normalizeCoFarmerCodeInput(rawCode);
  if (!isValidCoFarmerCode(normalized)) {
    return {
      ok: false,
      message: 'Please enter a valid Co-Farmer Code like CF-7K4M9P.',
    };
  }

  const myProfileId = sanitizeFirestoreId(currentFarm.profile.id, 'farm');
  const myFarmKey = getCoFarmerFarmKey(user.uid, myProfileId);
  const myCode = getCoFarmerCodeForFarm(user.uid, myProfileId);

  if (normalized === myCode) {
    return {
      ok: false,
      message:
        'That is this profile\'s own Co-Farmer Code! Share it with another farmer (or another family profile) to connect.',
    };
  }

  // Ensure our own profile showcase exists before creating the bidirectional link
  await publishCoFarmerPresence(user, currentFarm);

  const codePath = `farmCoFarmerCodes/${normalized}`;
  let targetData: Record<string, unknown> | null = null;
  try {
    const snap = await getDoc(doc(db, 'farmCoFarmerCodes', normalized));
    if (!snap.exists()) {
      // Check legacy collection so we can give an exact, friendly guidance message
      try {
        const legacySnap = await getDoc(doc(db, 'coFarmerCodes', normalized));
        if (legacySnap.exists()) {
          return {
            ok: false,
            message:
              'That is an older shared-account code. Open that farmer\'s profile (like Eva\'s) and copy their new individual CF-... code from the Co-Farmers tab!',
          };
        }
      } catch {
        // Ignore legacy probe errors
      }
      return {
        ok: false,
        message:
          'We could not find that Co-Farmer Code yet. Ask your Co-Farmer to open Ev\'s Meadowfarm while signed into Google once so their profile syncs!',
      };
    }
    targetData = snap.data() as Record<string, unknown>;
  } catch (err) {
    if (isOfflineFirestoreError(err)) {
      return { ok: false, message: 'You appear to be offline. Reconnect to add a Co-Farmer.' };
    }
    handleFirestoreError(err, OperationType.GET, codePath);
  }

  if (
    !targetData ||
    typeof targetData.ownerId !== 'string' ||
    typeof targetData.farmKey !== 'string' ||
    typeof targetData.profileId !== 'string'
  ) {
    return { ok: false, message: 'Could not read that Co-Farmer profile.' };
  }

  const targetOwnerId = targetData.ownerId;
  const targetFarmKey = targetData.farmKey;
  const targetProfileId = targetData.profileId;

  if (targetFarmKey === myFarmKey) {
    return { ok: false, message: 'That is this profile\'s own Co-Farmer Code!' };
  }

  const targetName = sanitizeString(targetData.farmerName, 'Co-Farmer', 40);
  const targetFarmName = sanitizeString(targetData.farmName, 'Meadowfarm', 60);
  const targetAvatarId = sanitizeAvatarId(targetData.avatarId);

  const myName = sanitizeString(currentFarm.profile.farmerName, 'Farmer', 40);
  const myFarmName = sanitizeString(currentFarm.profile.farmName, 'Meadowfarm', 60);
  const myAvatarId = sanitizeAvatarId(currentFarm.profile.avatarId);

  const linkId = getSortedLinkId(myFarmKey, targetFarmKey);
  const linkPath = `farmCoFarmerLinks/${linkId}`;
  const linkRef = doc(db, 'farmCoFarmerLinks', linkId);

  try {
    const existingLink = await getDoc(linkRef);
    if (existingLink.exists()) {
      return {
        ok: true,
        message: `${myName} and ${targetName} are already synced as Co-Farmers!`,
        coFarmerName: targetName,
      };
    }
  } catch (err) {
    if (isOfflineFirestoreError(err)) {
      return { ok: false, message: 'You appear to be offline. Reconnect to add a Co-Farmer.' };
    }
    handleFirestoreError(err, OperationType.GET, linkPath);
  }

  const amA = myFarmKey < targetFarmKey;
  const memberAFarmKey = amA ? myFarmKey : targetFarmKey;
  const memberBFarmKey = amA ? targetFarmKey : myFarmKey;
  const memberAOwnerId = amA ? user.uid : targetOwnerId;
  const memberBOwnerId = amA ? targetOwnerId : user.uid;

  const isCrossAccount = user.uid !== targetOwnerId;
  let myAccessExists = false;
  let targetAccessExists = false;

  const myAccessId = `${user.uid}__${targetFarmKey}`;
  const targetAccessId = `${targetOwnerId}__${myFarmKey}`;
  const myAccessRef = doc(db, 'farmCoFarmerAccess', myAccessId);
  const targetAccessRef = doc(db, 'farmCoFarmerAccess', targetAccessId);

  if (isCrossAccount) {
    try {
      const [myAccessSnap, targetAccessSnap] = await Promise.all([
        getDoc(myAccessRef),
        getDoc(targetAccessRef),
      ]);
      myAccessExists = myAccessSnap.exists();
      targetAccessExists = targetAccessSnap.exists();
    } catch (err) {
      if (isOfflineFirestoreError(err)) {
        return { ok: false, message: 'You appear to be offline. Reconnect to add a Co-Farmer.' };
      }
      handleFirestoreError(err, OperationType.GET, `farmCoFarmerAccess/${myAccessId}`);
    }
  }

  try {
    const batch = writeBatch(db);
    batch.set(linkRef, {
      linkId,
      memberFarmKeys: [memberAFarmKey, memberBFarmKey],
      memberOwnerIds: [memberAOwnerId, memberBOwnerId],
      initiatorOwnerId: user.uid,
      initiatorFarmKey: myFarmKey,
      memberAFarmKey,
      memberAOwnerId,
      memberAProfileId: amA ? myProfileId : targetProfileId,
      memberAFarmerName: amA ? myName : targetName,
      memberAFarmName: amA ? myFarmName : targetFarmName,
      memberAAvatarId: amA ? myAvatarId : targetAvatarId,
      memberACode: amA ? myCode : normalized,
      memberBFarmKey,
      memberBOwnerId,
      memberBProfileId: amA ? targetProfileId : myProfileId,
      memberBFarmerName: amA ? targetName : myName,
      memberBFarmName: amA ? targetFarmName : myFarmName,
      memberBAvatarId: amA ? targetAvatarId : myAvatarId,
      memberBCode: amA ? normalized : myCode,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (isCrossAccount) {
      if (myAccessExists) {
        batch.update(myAccessRef, {
          linkId,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(myAccessRef, {
          accessId: myAccessId,
          viewerUid: user.uid,
          targetOwnerId,
          targetFarmKey,
          linkId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      if (targetAccessExists) {
        batch.update(targetAccessRef, {
          linkId,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(targetAccessRef, {
          accessId: targetAccessId,
          viewerUid: targetOwnerId,
          targetOwnerId: user.uid,
          targetFarmKey: myFarmKey,
          linkId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();
  } catch (err) {
    if (isOfflineFirestoreError(err)) {
      return { ok: false, message: 'You appear to be offline. Reconnect to add a Co-Farmer.' };
    }
    handleFirestoreError(err, OperationType.CREATE, linkPath);
  }

  return {
    ok: true,
    message: `Connected ${myName} with ${targetName}! Both Co-Farmer lists are now synced live.`,
    coFarmerName: targetName,
  };
}

/**
 * Removes a Co-Farmer link atomically and updates or deletes any cross-account access pointers
 * without breaking access for sibling profiles on the same Google account that are still linked.
 */
export async function removeCoFarmerLink(
  user: User,
  link: CoFarmerLinkRecord,
  allUserRawLinks: RawCoFarmerLinkDoc[]
): Promise<void> {
  const linkPath = `farmCoFarmerLinks/${link.linkId}`;
  const remainingLinks = allUserRawLinks.filter((l) => l.linkId !== link.linkId);
  const myFarmKey =
    link.memberFarmKeys[0] === link.coFarmerFarmKey
      ? link.memberFarmKeys[1]
      : link.memberFarmKeys[0];

  const isCrossAccount = user.uid !== link.coFarmerOwnerId;

  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'farmCoFarmerLinks', link.linkId));

    if (isCrossAccount) {
      const myAccessRef = doc(db, 'farmCoFarmerAccess', `${user.uid}__${link.coFarmerFarmKey}`);
      const altForTarget = remainingLinks.find(
        (l) =>
          l.memberOwnerIds.includes(user.uid) &&
          l.memberFarmKeys.includes(link.coFarmerFarmKey)
      );
      if (altForTarget) {
        batch.update(myAccessRef, {
          linkId: altForTarget.linkId,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.delete(myAccessRef);
      }

      const peerAccessRef = doc(db, 'farmCoFarmerAccess', `${link.coFarmerOwnerId}__${myFarmKey}`);
      const altForMe = remainingLinks.find(
        (l) =>
          l.memberOwnerIds.includes(link.coFarmerOwnerId) &&
          l.memberFarmKeys.includes(myFarmKey)
      );
      if (altForMe) {
        batch.update(peerAccessRef, {
          linkId: altForMe.linkId,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.delete(peerAccessRef);
      }
    }

    await batch.commit();
  } catch (err) {
    if (isOfflineFirestoreError(err)) return;
    handleFirestoreError(err, OperationType.DELETE, linkPath);
  }
}

export function subscribeAllUserCoFarmerLinks(
  user: User,
  onLinks: (links: RawCoFarmerLinkDoc[]) => void
): Unsubscribe {
  if (!user.emailVerified) {
    onLinks([]);
    return () => {};
  }

  const q = query(
    collection(db, 'farmCoFarmerLinks'),
    where('memberOwnerIds', 'array-contains', user.uid)
  );

  return onSnapshot(
    q,
    (snap) => {
      const results: RawCoFarmerLinkDoc[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        const memberAFarmKey = typeof d.memberAFarmKey === 'string' ? d.memberAFarmKey : '';
        const memberBFarmKey = typeof d.memberBFarmKey === 'string' ? d.memberBFarmKey : '';
        const memberAOwnerId = typeof d.memberAOwnerId === 'string' ? d.memberAOwnerId : '';
        const memberBOwnerId = typeof d.memberBOwnerId === 'string' ? d.memberBOwnerId : '';
        if (!memberAFarmKey || !memberBFarmKey || !memberAOwnerId || !memberBOwnerId) return;

        results.push({
          linkId: docSnap.id,
          memberFarmKeys: [memberAFarmKey, memberBFarmKey],
          memberOwnerIds: [memberAOwnerId, memberBOwnerId],
          initiatorOwnerId: typeof d.initiatorOwnerId === 'string' ? d.initiatorOwnerId : memberAOwnerId,
          initiatorFarmKey: typeof d.initiatorFarmKey === 'string' ? d.initiatorFarmKey : memberAFarmKey,
          memberAFarmKey,
          memberAOwnerId,
          memberAProfileId: typeof d.memberAProfileId === 'string' ? d.memberAProfileId : 'farm',
          memberAFarmerName: sanitizeString(d.memberAFarmerName, 'Co-Farmer', 40),
          memberAFarmName: sanitizeString(d.memberAFarmName, 'Meadowfarm', 60),
          memberAAvatarId: sanitizeAvatarId(d.memberAAvatarId),
          memberACode: sanitizeString(d.memberACode, 'CF-000000', 9),
          memberBFarmKey,
          memberBOwnerId,
          memberBProfileId: typeof d.memberBProfileId === 'string' ? d.memberBProfileId : 'farm',
          memberBFarmerName: sanitizeString(d.memberBFarmerName, 'Co-Farmer', 40),
          memberBFarmName: sanitizeString(d.memberBFarmName, 'Meadowfarm', 60),
          memberBAvatarId: sanitizeAvatarId(d.memberBAvatarId),
          memberBCode: sanitizeString(d.memberBCode, 'CF-000000', 9),
          status: 'active',
        });
      });
      onLinks(results);
    },
    (err) => {
      if (isOfflineFirestoreError(err)) return;
      handleFirestoreError(err, OperationType.LIST, 'farmCoFarmerLinks');
    }
  );
}

/**
 * Subscribes live to each connected Co-Farmer profile's read-only showcase (/farmCoFarmerShowcases/{farmKey})
 * so scores, harvests, and farm visits update independently for every family profile.
 */
export function subscribeCoFarmerShowcases(
  farmKeys: string[],
  onFarmsChange: (farmsByKey: Record<string, CoFarmerFarmShowcase>) => void
): Unsubscribe {
  const uniqueKeys = Array.from(new Set(farmKeys)).filter(Boolean);
  if (uniqueKeys.length === 0) {
    onFarmsChange({});
    return () => {};
  }

  const farmsMap: Record<string, CoFarmerFarmShowcase> = {};
  const unsubs: Unsubscribe[] = [];

  for (const targetKey of uniqueKeys) {
    const farmPath = `farmCoFarmerShowcases/${targetKey}`;
    const unsub = onSnapshot(
      doc(db, 'farmCoFarmerShowcases', targetKey),
      (snap) => {
        if (!snap.exists()) {
          delete farmsMap[targetKey];
        } else {
          const d = snap.data() as Record<string, unknown>;
          const ownerId = typeof d.ownerId === 'string' ? d.ownerId : '';
          const profileId = typeof d.profileId === 'string' ? d.profileId : 'farm';
          farmsMap[targetKey] = {
            farmKey: targetKey,
            ownerId,
            profileId,
            coFarmerCode: sanitizeString(
              d.coFarmerCode,
              ownerId ? getCoFarmerCodeForFarm(ownerId, profileId) : 'CF-000000',
              9
            ),
            farmerName: sanitizeString(d.farmerName, 'Co-Farmer', 40),
            farmName: sanitizeString(d.farmName, 'Meadowfarm', 60),
            avatarId: sanitizeAvatarId(d.avatarId),
            season: sanitizeSeason(d.season),
            day: clampInt(d.day, 1, 30, 1),
            year: clampInt(d.year, 1, 999, 1),
            weather: sanitizeWeather(d.weather),
            level: clampInt(d.level, 1, 100, 1),
            score: clampInt(d.score, 0, 100000000, 0),
            cropsHarvested: clampInt(d.cropsHarvested, 0, 10000000, 0),
            machinesUnlocked: clampInt(d.machinesUnlocked, 0, 20, 0),
            animalsOwned: clampInt(d.animalsOwned, 0, 500, 0),
            dayLabel: sanitizeString(d.dayLabel, 'Spring Day 1, Yr 1', 40),
            farmSnapshot: d.farmSnapshot as CoFarmerFarmSnapshot,
            updatedAtMs: timestampToMs(d.updatedAt),
          };
        }
        onFarmsChange({ ...farmsMap });
      },
      (err) => {
        if (isOfflineFirestoreError(err)) return;
        const code = (err as { code?: string })?.code ?? '';
        if (code === 'permission-denied') {
          delete farmsMap[targetKey];
          onFarmsChange({ ...farmsMap });
          return;
        }
        handleFirestoreError(err, OperationType.GET, farmPath);
      }
    );
    unsubs.push(unsub);
  }

  return () => {
    unsubs.forEach((fn) => fn());
  };
}

export function subscribeAllUserCoFarmerTrades(
  user: User,
  onTrades: (trades: CoFarmerTradeRecord[]) => void
): Unsubscribe {
  if (!user.emailVerified) {
    onTrades([]);
    return () => {};
  }

  const q = query(
    collection(db, 'farmCoFarmerTrades'),
    where('memberOwnerIds', 'array-contains', user.uid)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list: CoFarmerTradeRecord[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        const fromFarmKey = typeof d.fromFarmKey === 'string' ? d.fromFarmKey : '';
        const toFarmKey = typeof d.toFarmKey === 'string' ? d.toFarmKey : '';
        const fromOwnerId = typeof d.fromOwnerId === 'string' ? d.fromOwnerId : '';
        const toOwnerId = typeof d.toOwnerId === 'string' ? d.toOwnerId : '';
        if (!fromFarmKey || !toFarmKey || !fromOwnerId || !toOwnerId) return;

        list.push({
          tradeId: docSnap.id,
          memberFarmKeys: [fromFarmKey, toFarmKey],
          memberOwnerIds: [fromOwnerId, toOwnerId],
          fromFarmKey,
          fromOwnerId,
          toFarmKey,
          toOwnerId,
          fromFarmerName: sanitizeString(d.fromFarmerName, 'Farmer', 40),
          fromFarmName: sanitizeString(d.fromFarmName, 'Meadowfarm', 60),
          toFarmerName: sanitizeString(d.toFarmerName, 'Co-Farmer', 40),
          toFarmName: sanitizeString(d.toFarmName, 'Meadowfarm', 60),
          offerKind: d.offerKind === 'coins' ? 'coins' : 'item',
          offerItemId: (typeof d.offerItemId === 'string' ? d.offerItemId : 'none') as ProductId | 'none',
          offerQty: clampInt(d.offerQty, 1, 50000, 1),
          requestKind:
            d.requestKind === 'coins' ? 'coins' : d.requestKind === 'gift' ? 'gift' : 'item',
          requestItemId: (typeof d.requestItemId === 'string' ? d.requestItemId : 'none') as ProductId | 'none',
          requestQty: clampInt(d.requestQty, 0, 50000, 0),
          status: (typeof d.status === 'string' ? d.status : 'pending') as CoFarmerTradeStatus,
          senderSettled: Boolean(d.senderSettled),
          createdAtMs: timestampToMs(d.createdAt),
          updatedAtMs: timestampToMs(d.updatedAt),
        });
      });

      list.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onTrades(list);
    },
    (err) => {
      if (isOfflineFirestoreError(err)) return;
      handleFirestoreError(err, OperationType.LIST, 'farmCoFarmerTrades');
    }
  );
}

export interface CreateTradeParams {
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

export async function createCoFarmerTradeOffer(
  user: User,
  currentFarm: FarmState,
  params: CreateTradeParams
): Promise<string> {
  const rand = Math.random().toString(36).slice(2, 8);
  const tradeId = `tr_${Date.now()}_${rand}`;
  const tradePath = `farmCoFarmerTrades/${tradeId}`;
  const fromFarmKey = getCoFarmerFarmKey(user.uid, currentFarm.profile.id);

  const offerQty =
    params.offerKind === 'coins'
      ? clampInt(params.offerQty, 1, 50000, 1)
      : clampInt(params.offerQty, 1, 500, 1);

  const requestQty =
    params.requestKind === 'gift'
      ? 0
      : params.requestKind === 'coins'
      ? clampInt(params.requestQty, 1, 50000, 1)
      : clampInt(params.requestQty, 1, 500, 1);

  try {
    await setDoc(doc(db, 'farmCoFarmerTrades', tradeId), {
      tradeId,
      memberFarmKeys: [fromFarmKey, params.toFarmKey],
      memberOwnerIds: [user.uid, params.toOwnerId],
      fromFarmKey,
      fromOwnerId: user.uid,
      toFarmKey: params.toFarmKey,
      toOwnerId: params.toOwnerId,
      fromFarmerName: sanitizeString(currentFarm.profile.farmerName, 'Farmer', 40),
      fromFarmName: sanitizeString(currentFarm.profile.farmName, 'Meadowfarm', 60),
      toFarmerName: sanitizeString(params.toFarmerName, 'Co-Farmer', 40),
      toFarmName: sanitizeString(params.toFarmName, 'Meadowfarm', 60),
      offerKind: params.offerKind,
      offerItemId: params.offerKind === 'coins' ? 'none' : params.offerItemId,
      offerQty,
      requestKind: params.requestKind,
      requestItemId: params.requestKind === 'item' ? params.requestItemId : 'none',
      requestQty,
      status: 'pending',
      senderSettled: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, tradePath);
  }

  return tradeId;
}

export async function acceptCoFarmerTrade(tradeId: string): Promise<void> {
  const tradePath = `farmCoFarmerTrades/${tradeId}`;
  try {
    await updateDoc(doc(db, 'farmCoFarmerTrades', tradeId), {
      status: 'accepted',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, tradePath);
  }
}

export async function declineCoFarmerTrade(tradeId: string): Promise<void> {
  const tradePath = `farmCoFarmerTrades/${tradeId}`;
  try {
    await updateDoc(doc(db, 'farmCoFarmerTrades', tradeId), {
      status: 'declined',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, tradePath);
  }
}

export async function cancelCoFarmerTrade(tradeId: string): Promise<void> {
  const tradePath = `farmCoFarmerTrades/${tradeId}`;
  try {
    await updateDoc(doc(db, 'farmCoFarmerTrades', tradeId), {
      status: 'cancelled',
      senderSettled: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, tradePath);
  }
}

export async function settleSenderTrade(
  tradeId: string,
  targetStatus: 'completed' | 'refunded'
): Promise<void> {
  const tradePath = `farmCoFarmerTrades/${tradeId}`;
  try {
    await updateDoc(doc(db, 'farmCoFarmerTrades', tradeId), {
      status: targetStatus,
      senderSettled: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (isOfflineFirestoreError(err)) return;
    handleFirestoreError(err, OperationType.UPDATE, tradePath);
  }
}

export const CO_FARMER_GIFT_META: Record<
  CoFarmerGiftType,
  {
    id: CoFarmerGiftType;
    name: string;
    emoji: string;
    description: string;
    rewardSummary: string;
  }
> = {
  heirloom_seeds: {
    id: 'heirloom_seeds',
    name: 'Heirloom Seeds',
    emoji: '🌱',
    description: 'A golden packet of heirloom meadow seeds & compost.',
    rewardSummary: '+$35 Seed Coins & +2 Compost Bags',
  },
  animal_treats: {
    id: 'animal_treats',
    name: 'Animal Treats',
    emoji: '🍎',
    description: 'Crunchy orchard-oat treats for every barnyard friend.',
    rewardSummary: '+15 Happiness & +10 Health for all animals',
  },
  knitted_scarf: {
    id: 'knitted_scarf',
    name: 'Knitted Scarf',
    emoji: '🧣',
    description: 'A cozy hand-knitted wool scarf wrapped in ribbon.',
    rewardSummary: '+1 Cozy Winter Scarf in Barn & +25 XP',
  },
};

export function getTodayLocalDayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyGiftBoxId(
  fromFarmKey: string,
  toFarmKey: string,
  dayKey = getTodayLocalDayKey()
): string {
  return `${fromFarmKey}__${toFarmKey}__${dayKey}`;
}

export function subscribeAllUserCoFarmerGifts(
  user: User,
  onGifts: (gifts: CoFarmerGiftRecord[]) => void
): Unsubscribe {
  if (!user.emailVerified) {
    onGifts([]);
    return () => {};
  }

  const q = query(
    collection(db, 'farmCoFarmerGifts'),
    where('memberOwnerIds', 'array-contains', user.uid)
  );

  return onSnapshot(
    q,
    (snap) => {
      const list: CoFarmerGiftRecord[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        const fromFarmKey = typeof d.fromFarmKey === 'string' ? d.fromFarmKey : '';
        const toFarmKey = typeof d.toFarmKey === 'string' ? d.toFarmKey : '';
        const fromOwnerId = typeof d.fromOwnerId === 'string' ? d.fromOwnerId : '';
        const toOwnerId = typeof d.toOwnerId === 'string' ? d.toOwnerId : '';
        if (!fromFarmKey || !toFarmKey || !fromOwnerId || !toOwnerId) return;

        const giftType: CoFarmerGiftType =
          d.giftType === 'animal_treats'
            ? 'animal_treats'
            : d.giftType === 'knitted_scarf'
            ? 'knitted_scarf'
            : 'heirloom_seeds';
        const status: CoFarmerGiftStatus = d.status === 'claimed' ? 'claimed' : 'unopened';

        list.push({
          giftId: docSnap.id,
          memberFarmKeys: [fromFarmKey, toFarmKey],
          memberOwnerIds: [fromOwnerId, toOwnerId],
          fromFarmKey,
          fromOwnerId,
          toFarmKey,
          toOwnerId,
          fromFarmerName: sanitizeString(d.fromFarmerName, 'Co-Farmer', 40),
          fromFarmName: sanitizeString(d.fromFarmName, 'Meadowfarm', 60),
          giftType,
          dayKey: typeof d.dayKey === 'string' ? d.dayKey : getTodayLocalDayKey(),
          status,
          createdAtMs: timestampToMs(d.createdAt),
          updatedAtMs: timestampToMs(d.updatedAt),
        });
      });

      list.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onGifts(list);
    },
    (err) => {
      if (isOfflineFirestoreError(err)) return;
      handleFirestoreError(err, OperationType.LIST, 'farmCoFarmerGifts');
    }
  );
}

export async function sendCoFarmerGiftBox(
  user: User,
  currentFarm: FarmState,
  target: { farmKey: string; ownerId: string; farmerName: string },
  giftType: CoFarmerGiftType
): Promise<{ ok: boolean; message: string }> {
  if (!user.emailVerified) {
    return { ok: false, message: 'Sign in with Google to leave a gift box at your Co-Farmer’s gate.' };
  }

  const fromFarmKey = getCoFarmerFarmKey(user.uid, currentFarm.profile.id);
  if (fromFarmKey === target.farmKey) {
    return { ok: false, message: 'You cannot leave a gift box for your own farm!' };
  }

  const dayKey = getTodayLocalDayKey();
  const giftId = getDailyGiftBoxId(fromFarmKey, target.farmKey, dayKey);
  const giftPath = `farmCoFarmerGifts/${giftId}`;
  const giftRef = doc(db, 'farmCoFarmerGifts', giftId);

  try {
    const existingSnap = await getDoc(giftRef);
    if (existingSnap.exists()) {
      return {
        ok: false,
        message: `You already left a free daily gift box at ${target.farmerName}’s gate today! Come back tomorrow to leave another.`,
      };
    }

    await setDoc(giftRef, {
      giftId,
      memberFarmKeys: [fromFarmKey, target.farmKey],
      memberOwnerIds: [user.uid, target.ownerId],
      fromFarmKey,
      fromOwnerId: user.uid,
      toFarmKey: target.farmKey,
      toOwnerId: target.ownerId,
      fromFarmerName: sanitizeString(currentFarm.profile.farmerName, 'Farmer', 40),
      fromFarmName: sanitizeString(currentFarm.profile.farmName, 'Meadowfarm', 60),
      giftType,
      dayKey,
      status: 'unopened',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const giftName = CO_FARMER_GIFT_META[giftType].name;
    return {
      ok: true,
      message: `Left a free ${giftName} gift box on ${target.farmerName}’s porch!`,
    };
  } catch (err) {
    if (isOfflineFirestoreError(err)) {
      return { ok: false, message: 'You appear to be offline. Reconnect to leave a gift box.' };
    }
    handleFirestoreError(err, OperationType.CREATE, giftPath);
    return { ok: false, message: 'Could not leave gift box right now.' };
  }
}

export async function claimCoFarmerGiftBox(giftId: string): Promise<void> {
  const giftPath = `farmCoFarmerGifts/${giftId}`;
  try {
    await updateDoc(doc(db, 'farmCoFarmerGifts', giftId), {
      status: 'claimed',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, giftPath);
  }
}

