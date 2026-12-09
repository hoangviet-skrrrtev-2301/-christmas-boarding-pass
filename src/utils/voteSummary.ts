import {
  ACTIVITY_OPTIONS,
  ActivityOption,
  ChallengeDifficultyInfo,
  CrewCheckIn,
  GroupMissionMeta,
  LOCATION_CATEGORY_META,
  LOCATION_CATEGORY_ORDER,
  LOCATION_OPTIONS,
  LocationCategory,
  LocationOption,
  TIME_OPTIONS,
  TimeOption,
  getGroupMissionBonus,
  getMissionDifficulty,
  resolveGuestProfile,
} from '../data/eventData';

export interface RankedItem<T> {
  item: T;
  score: number;
  rawVotes: number;
  voters: string[];
  percent: number;
}

export interface CategoryVoteGroup {
  category: LocationCategory;
  label: string;
  shortLabel: string;
  winner: RankedItem<LocationOption> | null;
  tiedWinners: Array<RankedItem<LocationOption>>;
  ranked: Array<RankedItem<LocationOption>>;
}

export interface GroupVoteSummary {
  totalCheckedIn: number;
  activeVoters: number;
  goingCount: number;
  onlineCount: number;
  maybeCount: number;
  declinedCount: number;
  topTime: RankedItem<TimeOption> | null;
  rankedTimes: Array<RankedItem<TimeOption>>;
  topLocations: Array<RankedItem<LocationOption>>; // Top 6
  categoryGroups: CategoryVoteGroup[]; // Strictly grouped: Quán ăn, Quán cà phê, Vui chơi (ALL voted)
  topActivities: Array<RankedItem<ActivityOption>>; // Top 6
  allActivities: Array<RankedItem<ActivityOption>>; // ALL voted activities
}

export interface ChallengeWeightItem {
  slotLabel: string;
  text: string;
  difficulty: ChallengeDifficultyInfo;
}

export interface MemberWeightBreakdown {
  memberId: string;
  memberKey: string;
  name: string;
  shortName: string;
  status: CrewCheckIn['status'];
  submissionOrder: number;
  challenges: ChallengeWeightItem[];
  difficultyMultiplier: number; // D_i
  timeMultiplier: number | null; // T_i (null until 6/6 revealed)
  finalWeight: number | null; // W_i = D_i * T_i (null until revealed)
}

export interface UltimateVoteSummary {
  isRevealed: boolean;
  totalSubmitted: number;
  requiredForReveal: number;
  memberWeights: MemberWeightBreakdown[];
  weightedSummary: GroupVoteSummary;
  tiedTopLocations: Array<RankedItem<LocationOption>>;
  tiedCategoryGroups: CategoryVoteGroup[];
  leadingGroupMission: {
    meta: GroupMissionMeta;
    votes: number;
  } | null;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

// Seamlessly upgrades already-saved legacy T_i values [0.90..1.20] to the expanded dramatic pool [0.70..1.90]
// while preserving the exact server-shuffled rank order without resetting any existing check-ins.
const LEGACY_TIME_MULTIPLIER_UPGRADE: Record<string, number> = {
  '0.9': 0.7,
  '0.96': 0.85,
  '1.02': 1.05,
  '1.08': 1.25,
  '1.14': 1.55,
  '1.2': 1.9,
};

function upgradeTimeMultiplier(raw: number): number {
  const key = String(round2(raw));
  return LEGACY_TIME_MULTIPLIER_UPGRADE[key] ?? round2(raw);
}

function getShortVoterLabel(name: string): string {
  const profile = resolveGuestProfile(name);
  return profile ? profile.tabLabel : name.trim();
}

export function getMemberKey(member: Pick<CrewCheckIn, 'id' | 'name'>): string {
  return resolveGuestProfile(member.name)?.slug ?? member.id;
}

/**
 * Extracts all recorded challenges for a member and computes D_i.
 * Rule 2: Special challenges (B11-B15 / secretMission) are only counted
 * when the member confirmed and actually received them.
 */
export function computeMemberChallengeDifficulty(member: CrewCheckIn): {
  challenges: ChallengeWeightItem[];
  difficultyMultiplier: number;
} {
  const challenges: ChallengeWeightItem[] = [];

  if (member.mission) {
    const parts = member.mission
      .split(' + ')
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts[0]) {
      challenges.push({
        slotLabel: '#1',
        text: parts[0],
        difficulty: getMissionDifficulty(parts[0]),
      });
    }
    if (parts[1]) {
      challenges.push({
        slotLabel: '#2',
        text: parts[1],
        difficulty: getMissionDifficulty(parts[1]),
      });
    }
  }

  // Rule 2: Count secretMission only if member confirmed & actually received it
  if (member.secretMission && member.secretMission.trim()) {
    const text = member.secretMission.trim();
    challenges.push({
      slotLabel: 'Bí mật #3',
      text,
      difficulty: getMissionDifficulty(text),
    });
  }

  if (challenges.length === 0) {
    return { challenges: [], difficultyMultiplier: 1.0 };
  }

  const avg =
    challenges.reduce((sum, item) => sum + item.difficulty.multiplier, 0) / challenges.length;

  return {
    challenges,
    difficultyMultiplier: round2(avg),
  };
}

/**
 * Computes ranked dates, category-grouped venues (Quán ăn / Quán cà phê / Vui chơi),
 * overall Top 4 locations, and Top 5 activities.
 */
export function computeGroupVoteSummary(
  crewList: CrewCheckIn[],
  memberWeights?: Record<string, number>,
  locationsPool: LocationOption[] = LOCATION_OPTIONS,
  activitiesPool: ActivityOption[] = ACTIVITY_OPTIONS,
  options?: { ultimateWildMode?: boolean }
): GroupVoteSummary {
  const isWildUltimate = Boolean(options?.ultimateWildMode && memberWeights);
  const activeMembers = crewList.filter((c) => c.status !== 'declined');
  const totalWeight = activeMembers.reduce((sum, m) => {
    const key = getMemberKey(m);
    return sum + (memberWeights?.[key] ?? 1);
  }, 0);

  const timeMap = new Map<string, { score: number; rawVotes: number; voters: string[] }>();
  const locMap = new Map<string, { score: number; rawVotes: number; voters: string[] }>();
  const actMap = new Map<string, { score: number; rawVotes: number; voters: string[] }>();
  const locById = new Map(locationsPool.map((l) => [l.id, l]));

  for (const m of activeMembers) {
    const key = getMemberKey(m);
    const weight = memberWeights?.[key] ?? 1;
    const voterLabel = getShortVoterLabel(m.name);

    // Date votes
    if (m.timeId) {
      const entry = timeMap.get(m.timeId) ?? { score: 0, rawVotes: 0, voters: [] };
      entry.score = round2(entry.score + weight);
      entry.rawVotes += 1;
      entry.voters.push(voterLabel);
      timeMap.set(m.timeId, entry);
    }

    // Location votes (deduplicated per member, preserving exact click order!)
    const uniqueLocs = Array.from(new Set(m.locationIds || []));
    const focusFactor =
      isWildUltimate && uniqueLocs.length > 0 ? 3 / Math.max(2, uniqueLocs.length) : 1;
    const presenceFactor = isWildUltimate && m.status === 'online' ? 0.55 : 1;
    const seenCategories = new Set<LocationCategory>();

    for (const locId of uniqueLocs) {
      const locObj = locById.get(locId);
      const isFirstInCategory =
        Boolean(locObj) && !seenCategories.has(locObj!.category);
      if (locObj) seenCategories.add(locObj.category);
      const priorityBoost = isWildUltimate && isFirstInCategory ? 1.6 : 1;
      const locWeight = isWildUltimate
        ? round2(weight * focusFactor * presenceFactor * priorityBoost)
        : weight;

      const entry = locMap.get(locId) ?? { score: 0, rawVotes: 0, voters: [] };
      entry.score = round2(entry.score + locWeight);
      entry.rawVotes += 1;
      entry.voters.push(voterLabel);
      locMap.set(locId, entry);
    }

    // Activity votes (deduplicated per member)
    const uniqueActs = Array.from(new Set(m.activityIds || []));
    const actFocusFactor =
      isWildUltimate && uniqueActs.length > 0 ? 5 / Math.max(3, uniqueActs.length) : 1;
    for (const actId of uniqueActs) {
      const actWeight = isWildUltimate ? round2(weight * actFocusFactor) : weight;
      const entry = actMap.get(actId) ?? { score: 0, rawVotes: 0, voters: [] };
      entry.score = round2(entry.score + actWeight);
      entry.rawVotes += 1;
      entry.voters.push(voterLabel);
      actMap.set(actId, entry);
    }
  }

  const denom = totalWeight > 0 ? totalWeight : 1;

  const rankedTimes: Array<RankedItem<TimeOption>> = TIME_OPTIONS.map((item) => {
    const data = timeMap.get(item.id) ?? { score: 0, rawVotes: 0, voters: [] };
    return {
      item,
      score: round2(data.score),
      rawVotes: data.rawVotes,
      voters: data.voters,
      percent: Math.round((data.score / denom) * 100),
    };
  }).sort((a, b) => b.score - a.score || b.rawVotes - a.rawVotes);

  const allVotedLocations: Array<RankedItem<LocationOption>> = locationsPool.map((item) => {
    const data = locMap.get(item.id) ?? { score: 0, rawVotes: 0, voters: [] };
    return {
      item,
      score: round2(data.score),
      rawVotes: data.rawVotes,
      voters: data.voters,
      percent: Math.round((data.score / denom) * 100),
    };
  })
    .filter((entry) => entry.rawVotes > 0)
    .sort((a, b) => b.score - a.score || b.rawVotes - a.rawVotes);

  const topLocations = allVotedLocations.slice(0, 6);

  // Strictly compare venues within each category: Quán ăn vs Quán ăn, Cà phê vs Cà phê, Vui chơi vs Vui chơi
  const categoryGroups: CategoryVoteGroup[] = LOCATION_CATEGORY_ORDER.map((category) => {
    const meta = LOCATION_CATEGORY_META[category];
    const ranked = allVotedLocations.filter((entry) => entry.item.category === category);
    const topScore = ranked[0]?.score ?? 0;
    const tied =
      ranked.length >= 2 ? ranked.filter((entry) => entry.score === topScore) : [];
    const tiedWinners = tied.length >= 2 ? tied : [];

    return {
      category,
      label: meta.label,
      shortLabel: meta.shortLabel,
      winner: ranked[0] ?? null,
      tiedWinners,
      ranked,
    };
  });

  const allActivities: Array<RankedItem<ActivityOption>> = activitiesPool.map((item) => {
    const data = actMap.get(item.id) ?? { score: 0, rawVotes: 0, voters: [] };
    return {
      item,
      score: round2(data.score),
      rawVotes: data.rawVotes,
      voters: data.voters,
      percent: Math.round((data.score / denom) * 100),
    };
  })
    .filter((entry) => entry.rawVotes > 0)
    .sort((a, b) => b.score - a.score || b.rawVotes - a.rawVotes);

  const topActivities = allActivities.slice(0, 6);

  return {
    totalCheckedIn: crewList.length,
    activeVoters: activeMembers.length,
    goingCount: crewList.filter((c) => c.status === 'going').length,
    onlineCount: crewList.filter((c) => c.status === 'online').length,
    maybeCount: crewList.filter((c) => c.status === 'maybe').length,
    declinedCount: crewList.filter((c) => c.status === 'declined').length,
    topTime: rankedTimes[0]?.rawVotes > 0 ? rankedTimes[0] : null,
    rankedTimes,
    topLocations,
    categoryGroups,
    topActivities,
    allActivities,
  };
}

/**
 * Full Ultimate Vote engine:
 *   W_i = D_i * T_i
 *   S_j = sum(V_ij * W_i)
 * Ranks venues strictly within each category (Quán ăn / Quán cà phê / Vui chơi)
 * so the final outing always has 1 Eat + 1 Cafe + 1 Play, with per-category tie detection.
 */
export function computeUltimateVoteSummary(
  crewList: CrewCheckIn[],
  serverRevealed: boolean,
  locationsPool: LocationOption[] = LOCATION_OPTIONS,
  activitiesPool: ActivityOption[] = ACTIVITY_OPTIONS
): UltimateVoteSummary {
  const requiredForReveal = 6;

  // Sort by server submission order (fallback to timestamp)
  const orderedCrew = [...crewList].sort((a, b) => {
    const orderA = a.submissionOrder ?? 99;
    const orderB = b.submissionOrder ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return new Date(a.updatedAt || 0).getTime() - new Date(b.updatedAt || 0).getTime();
  });

  const hasAllTimeMultipliers =
    orderedCrew.length > 0 &&
    orderedCrew.every((m) => typeof m.timeMultiplier === 'number');

  const isRevealed = serverRevealed && hasAllTimeMultipliers;

  const weightMap: Record<string, number> = {};
  const memberWeights: MemberWeightBreakdown[] = orderedCrew.map((member, index) => {
    const { challenges, difficultyMultiplier } = computeMemberChallengeDifficulty(member);
    const timeMultiplier =
      isRevealed && typeof member.timeMultiplier === 'number'
        ? upgradeTimeMultiplier(member.timeMultiplier)
        : null;
    const finalWeight =
      timeMultiplier !== null ? round2(difficultyMultiplier * timeMultiplier) : null;

    const memberKey = getMemberKey(member);
    if (finalWeight !== null) {
      weightMap[memberKey] = finalWeight;
    }

    return {
      memberId: member.id,
      memberKey,
      name: member.name,
      shortName: getShortVoterLabel(member.name),
      status: member.status,
      submissionOrder: member.submissionOrder ?? index + 1,
      challenges,
      difficultyMultiplier,
      timeMultiplier,
      finalWeight,
    };
  });

  const weightedSummary = computeGroupVoteSummary(
    orderedCrew,
    isRevealed ? weightMap : undefined,
    locationsPool,
    activitiesPool,
    { ultimateWildMode: isRevealed }
  );

  // Overall top tie (kept for compatibility)
  let tiedTopLocations: Array<RankedItem<LocationOption>> = [];
  if (isRevealed && weightedSummary.topLocations.length >= 2) {
    const bestScore = weightedSummary.topLocations[0].score;
    const tied = weightedSummary.topLocations.filter((l) => l.score === bestScore);
    if (tied.length >= 2) {
      tiedTopLocations = tied;
    }
  }

  // Per-category ties (Rule 6 applied cleanly within Quán ăn / Quán cà phê / Vui chơi)
  const tiedCategoryGroups = isRevealed
    ? weightedSummary.categoryGroups.filter((g) => g.tiedWinners.length >= 2)
    : [];

  // Collective group mission (informational reward only — never added to W_i)
  const groupCounts = new Map<string, number>();
  for (const m of orderedCrew) {
    if (m.status === 'declined' || !m.groupMission) continue;
    const key = m.groupMission.trim();
    groupCounts.set(key, (groupCounts.get(key) ?? 0) + 1);
  }
  let leadingGroupMission: UltimateVoteSummary['leadingGroupMission'] = null;
  let maxGroupVotes = 0;
  for (const [text, votes] of groupCounts.entries()) {
    if (votes > maxGroupVotes) {
      maxGroupVotes = votes;
      leadingGroupMission = {
        meta: getGroupMissionBonus(text),
        votes,
      };
    }
  }

  return {
    isRevealed,
    totalSubmitted: orderedCrew.length,
    requiredForReveal,
    memberWeights,
    weightedSummary,
    tiedTopLocations,
    tiedCategoryGroups,
    leadingGroupMission,
  };
}
