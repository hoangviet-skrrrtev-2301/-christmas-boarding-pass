import {
  ACTIVITY_OPTIONS,
  ActivityOption,
  CrewCheckIn,
  LOCATION_OPTIONS,
  LocationOption,
  TIME_OPTIONS,
  TimeOption,
  resolveGuestProfile,
} from '../data/eventData';

export interface RankedItem<T> {
  item: T;
  score: number;
  rawVotes: number;
  voters: string[];
  percent: number;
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
  topLocations: Array<RankedItem<LocationOption>>; // Top 4
  topActivities: Array<RankedItem<ActivityOption>>; // Top 5
}

function getShortVoterLabel(name: string): string {
  const profile = resolveGuestProfile(name);
  return profile ? profile.tabLabel : name.trim();
}

/**
 * Computes ranked dates, Top 4 locations, and Top 5 activities.
 * Ready for future "Ultimate Vote" personal multipliers via optional `memberWeights`.
 */
export function computeGroupVoteSummary(
  crewList: CrewCheckIn[],
  memberWeights?: Record<string, number>
): GroupVoteSummary {
  const activeMembers = crewList.filter((c) => c.status !== 'declined');
  const totalWeight = activeMembers.reduce((sum, m) => {
    const key = resolveGuestProfile(m.name)?.slug ?? m.id;
    return sum + (memberWeights?.[key] ?? 1);
  }, 0);

  const timeMap = new Map<string, { score: number; rawVotes: number; voters: string[] }>();
  const locMap = new Map<string, { score: number; rawVotes: number; voters: string[] }>();
  const actMap = new Map<string, { score: number; rawVotes: number; voters: string[] }>();

  for (const m of activeMembers) {
    const key = resolveGuestProfile(m.name)?.slug ?? m.id;
    const weight = memberWeights?.[key] ?? 1;
    const voterLabel = getShortVoterLabel(m.name);

    // Date votes
    if (m.timeId) {
      const entry = timeMap.get(m.timeId) ?? { score: 0, rawVotes: 0, voters: [] };
      entry.score += weight;
      entry.rawVotes += 1;
      entry.voters.push(voterLabel);
      timeMap.set(m.timeId, entry);
    }

    // Location votes (deduplicated per member)
    const uniqueLocs = Array.from(new Set(m.locationIds || []));
    for (const locId of uniqueLocs) {
      const entry = locMap.get(locId) ?? { score: 0, rawVotes: 0, voters: [] };
      entry.score += weight;
      entry.rawVotes += 1;
      entry.voters.push(voterLabel);
      locMap.set(locId, entry);
    }

    // Activity votes (deduplicated per member)
    const uniqueActs = Array.from(new Set(m.activityIds || []));
    for (const actId of uniqueActs) {
      const entry = actMap.get(actId) ?? { score: 0, rawVotes: 0, voters: [] };
      entry.score += weight;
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
      score: data.score,
      rawVotes: data.rawVotes,
      voters: data.voters,
      percent: Math.round((data.score / denom) * 100),
    };
  }).sort((a, b) => b.score - a.score || b.rawVotes - a.rawVotes);

  const topLocations: Array<RankedItem<LocationOption>> = LOCATION_OPTIONS.map((item) => {
    const data = locMap.get(item.id) ?? { score: 0, rawVotes: 0, voters: [] };
    return {
      item,
      score: data.score,
      rawVotes: data.rawVotes,
      voters: data.voters,
      percent: Math.round((data.score / denom) * 100),
    };
  })
    .filter((entry) => entry.rawVotes > 0)
    .sort((a, b) => b.score - a.score || b.rawVotes - a.rawVotes)
    .slice(0, 4);

  const topActivities: Array<RankedItem<ActivityOption>> = ACTIVITY_OPTIONS.map((item) => {
    const data = actMap.get(item.id) ?? { score: 0, rawVotes: 0, voters: [] };
    return {
      item,
      score: data.score,
      rawVotes: data.rawVotes,
      voters: data.voters,
      percent: Math.round((data.score / denom) * 100),
    };
  })
    .filter((entry) => entry.rawVotes > 0)
    .sort((a, b) => b.score - a.score || b.rawVotes - a.rawVotes)
    .slice(0, 5);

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
    topActivities,
  };
}
