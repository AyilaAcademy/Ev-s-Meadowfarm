# Ev's Meadowfarm — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Farm Privacy**: A farmer's saved farms under `/users/{userId}/farms/{profileId}` can ONLY be read, listed, created, updated, or deleted by the verified authenticated user whose `request.auth.uid == userId`. No guest and no other signed-in player can ever read or list another player's private save.
2. **Master Gate Parent Integrity**: A `/users/{userId}/farms/{profileId}` document cannot be created, read, updated, or deleted unless the parent `/users/{userId}` document exists and its `ownerId == request.auth.uid`.
3. **Owner-Only Visitor Analytics**: Anonymous visit events in `/visits/{visitId}` are strictly write-once (`create` only) with zero PII and can ONLY be read or listed by the verified app owner (`ashley@ayilaacademy.net` or `ashley70239@gmail.com` with `email_verified == true`) or a document in `/admins/{uid}`.
4. **No Self-Assigned Admin**: No client may create, update, or delete `/admins/{adminId}` documents.
5. **Strict Temporal & Identity Immutability**: `ownerId`, `profileId`, and `createdAt` are immutable after creation; `createdAt` on create and `updatedAt` on update must equal `request.time`.
6. **Zero-Scraping Co-Farmer Codes**: `/coFarmerCodes/{code}` supports exact-match `get` by verified users only (`allow list: if false`) and can only be created or updated by its `ownerId`.
7. **Strictly Read-Only Co-Farmer Farm Visiting**: `/coFarmerFarms/{ownerId}` can ONLY be written (`create` / `update`) by `ownerId`. Connected Co-Farmers (verified via `/coFarmerLinks/{sortedUidPair}`) may ONLY `get` the document — never list, modify, or delete it. Non-Co-Farmers are denied completely.
8. **Bidirectional Co-Farmer Link Integrity**: `/coFarmerLinks/{linkId}` requires deterministic sorted ID `memberAId__memberBId` (`memberAId < memberBId`), `initiatorId == request.auth.uid`, both members must have existing `/coFarmerFarms` documents, and only members can read, list (via `array-contains`), or delete the link.
9. **State-Machine-Hardened Co-Farmer Trades**: `/coFarmerTrades/{tradeId}` can only be created between connected Co-Farmers with `fromUid == request.auth.uid`, `status == 'pending'`, `senderSettled == false`. Only the receiver (`toUid`) may accept or decline a pending trade; only the sender (`fromUid`) may cancel a pending trade, settle an accepted trade (`completed`), or claim a refund on a declined trade (`refunded`). Terminal states (`completed`, `cancelled`, `refunded`) are permanently locked against further mutation.

10. **Per-Profile Co-Farmer Isolation (Family Shared Google Accounts)**: Each farmer profile owns a unique `farmKey` (`<ownerId>-<10charHash>`) and unique `CF-XXXXXX` code in `/farmCoFarmerCodes/{code}` and `/farmCoFarmerShowcases/{farmKey}`. `isFarmKeyOwnedBy(farmKey, request.auth.uid)` statically enforces prefix ownership so no user can spoof or overwrite another user's farmKey or code.
11. **Atomic Access Grants & Synchronous Revocation**: Cross-account `/farmCoFarmerLinks/{linkId}` creation atomically requires `/farmCoFarmerAccess/{viewerUid}__{targetFarmKey}` via `existsAfter(...)`. Reading `/farmCoFarmerShowcases/{farmKey}` as a non-owner requires BOTH an access doc AND that its referenced `/farmCoFarmerLinks/{linkId}` still exists — deleting the link synchronously revokes showcase visibility.
12. **Per-Profile Trade Routing**: `/farmCoFarmerTrades/{tradeId}` strictly requires `fromFarmKey != toFarmKey`, `isFarmKeyOwnedBy(fromFarmKey, request.auth.uid)`, and an active `/farmCoFarmerLinks/{sortedFarmKeys}` document.

## 2. Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Request with `email: "ashley70239@gmail.com"` and `email_verified: false` reading `/visits`.
2. **Self-Assigned Admin Write**: Authenticated user attempting `create` on `/admins/{theirUid}` with `{ uid: theirUid }`.
3. **Cross-User Farm Read**: User B attempting `get` or `list` on `/users/userA/farms/ashley-1`.
4. **Cross-User Farm Identity Spoof**: User B attempting `create` on `/users/userB/farms/f1` with `{ ownerId: "userA", ... }`.
5. **Orphaned Farm Creation (Master Gate Bypass)**: User A attempting `create` on `/users/userA/farms/f1` when `/users/userA` does not exist.
6. **Shadow Field Injection on Farm**: User A creating/updating a farm with extra ghost field `isAdmin: true` or `unlimitedCoins: true`.
7. **Immutable Field Tampering**: User A updating a farm and changing `createdAt` or `profileId` or `ownerId`.
8. **Client-Spoofed Timestamp**: User A creating a farm with a backdated `createdAt` instead of `serverTimestamp()` (`request.time`).
9. **ID Poisoning Attack**: Attempting to write `/visits/{1500-char-junk-id}` or IDs with invalid characters (`../admin`).
10. **Non-Admin Reading Visits**: Regular authenticated user (or unauthenticated guest) attempting `get` or `list` on `/visits`.
11. **Visit Tampering / Deletion**: Anyone attempting `update` or `delete` on `/visits/{visitId}`.
12. **Value Poisoning / Oversized Payload**: Sending `farmerName` longer than 40 chars, `deviceType: "hacked"`, or extra PII fields (`email`) to `/visits/{visitId}`.
13. **Co-Farmer Code Scraping**: Any user attempting `list` on `/coFarmerCodes` or `/farmCoFarmerCodes`.
14. **Stranger Reading Co-Farmer Farm**: User C (not linked to User A) attempting `get` on `/coFarmerFarms/userA` or `/farmCoFarmerShowcases/userA-abcdefgh12`.
15. **Visiting Co-Farmer Touching Host Farm**: Connected Co-Farmer attempting `update` on `/coFarmerFarms/userA` or `/farmCoFarmerShowcases/userA-abcdefgh12`.
16. **Trade Sender Spoofing**: User B attempting `create` on `/coFarmerTrades/t1` or `/farmCoFarmerTrades/t1` with `fromOwnerId: "userA"`.
17. **Sender Self-Accepting Trade**: Sender User A attempting `update` on `/coFarmerTrades/t1` or `/farmCoFarmerTrades/t1` from `pending` to `accepted`.
18. **Terminal State Replay / Double Claim**: Sender User A attempting `update` on a `completed` or `refunded` trade to mutate fields or re-trigger settlement.
19. **FarmKey Prefix Hijacking**: User B attempting `create` on `/farmCoFarmerShowcases/userA-abcdefgh12` or `/farmCoFarmerCodes/CF-123456` with `farmKey: "userA-abcdefgh12"`.
20. **Forged Access Grant Without Link**: User C attempting `create` on `/farmCoFarmerAccess/userC__userA-abcdefgh12` pointing to a non-existent or unrelated `linkId`.
21. **Self-Trade on Same Profile**: User A attempting `create` on `/farmCoFarmerTrades/t-self` with `fromFarmKey == toFarmKey`.
