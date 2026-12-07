import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  BarChart3,
  Check,
  ChevronDown,
  Copy,
  Disc3,
  Download,
  Gift,
  Link2,
  Music2,
  Plus,
  RefreshCw,
  Snowflake,
  Trash2,
  VolumeX,
} from 'lucide-react';
import { SnowfallCanvas, SnowIntensity } from './components/SnowfallCanvas';
import { CountdownBoard } from './components/CountdownBoard';
import { BoardingPassCard } from './components/BoardingPassCard';
import { CheckInDetailModal } from './components/CheckInDetailModal';
import { EnvelopeIntro } from './components/EnvelopeIntro';
import { LocationDetailModal } from './components/LocationDetailModal';
import { GroupSummaryModal } from './components/GroupSummaryModal';
import { InteractivePineTree } from './components/InteractivePineTree';
import { LocationCarousel } from './components/LocationCarousel';
import { MemoryWallSection } from './components/MemoryWallSection';
import { QuickNavDock } from './components/QuickNavDock';
import { SecretSantaModal } from './components/SecretSantaModal';
import { SpinWheelModal } from './components/SpinWheelModal';
import { TrainProgressTrack } from './components/TrainProgressTrack';
import { WishlistNotesWall } from './components/WishlistNotesWall';
import {
  ChristmasWreathCrest,
  FairyLightsBar,
  FooterWinterScene,
  SantaSleighFlyby,
  SectionDivider,
  TimeOfDaySkyBackdrop,
} from './components/ChristmasDecor';
import { TicketTiltFrame } from './components/TicketTiltFrame';
import {
  ACTIVITY_OPTIONS,
  ActivityOption,
  CRUSH_TRAP_MISSION,
  CrewCheckIn,
  DEFAULT_GUEST_PROFILE,
  DRESS_CODE,
  EVENT_CONFIG,
  GROUP_MISSIONS,
  GUEST_PROFILES,
  LOCATION_CATEGORY_META,
  LOCATION_CATEGORY_ORDER,
  LOCATION_OPTIONS,
  LOCKED_ACTIVITY_ID,
  LocationCategory,
  LocationOption,
  NORMAL_CHRISTMAS_MISSIONS,
  RsvpStatus,
  SPECIAL_LOCKED_MISSIONS,
  TIME_MULTIPLIER_POOL,
  TIME_OPTIONS,
  VenueSuggestion,
  getMissionDifficulty,
  pickInitialMandatoryMission,
  pickNormalMission,
  pickSecretMission,
  resolveGuestProfile,
  swapMandatoryMission,
} from './data/eventData';
import { musicBox } from './utils/musicBox';
import { renderBoardingPassBackPng, renderBoardingPassPng } from './utils/exportTicketPng';
import { getTimeOfDayAtmosphere } from './utils/timeOfDay';
import {
  computeGroupVoteSummary,
  computeUltimateVoteSummary,
} from './utils/voteSummary';

const LOCAL_STORAGE_KEY = 'xmas-express-keke-2026-v2-checkins';
const LOCAL_POOL_KEY = 'xmas-express-keke-2026-v2-time-pool';
const LOCAL_SUGGESTIONS_KEY = 'xmas-express-keke-2026-v2-suggestions';
const QUICK_TIME_PRESETS = ['17:00', '18:30', '19:00', '20:00'];

function loadLocalSuggestions(): VenueSuggestion[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_SUGGESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as VenueSuggestion[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalSuggestions(list: VenueSuggestion[]) {
  try {
    window.localStorage.setItem(LOCAL_SUGGESTIONS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

function getOrCreateLocalTimePool(): number[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_POOL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as number[];
      if (Array.isArray(parsed) && parsed.length === TIME_MULTIPLIER_POOL.length) {
        return parsed;
      }
    }
  } catch {
    // regenerate below
  }
  const arr = [...TIME_MULTIPLIER_POOL];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  try {
    window.localStorage.setItem(LOCAL_POOL_KEY, JSON.stringify(arr));
  } catch {
    // ignore storage errors
  }
  return arr;
}

function generateBookingCode(name: string, locCode: string, timeId: string): string {
  const clean = (name || 'KEKE')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 4)
    .padEnd(3, 'K');
  const dayPart = timeId.replace(/\D/g, '') || '24';
  return `KK26-${locCode}-${dayPart}${clean}`;
}

function loadLocalCrew(): CrewCheckIn[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CrewCheckIn[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalCrew(list: CrewCheckIn[]) {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

function pickRandomFrom(list: string[], exclude?: string): string {
  const pool = list.filter((m) => m !== exclude);
  return pool[Math.floor(Math.random() * pool.length)] ?? list[0];
}

function getInitialRecipientName(): string {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('to') || params.get('name') || '';
  const profile = resolveGuestProfile(raw);
  return profile ? profile.name : raw;
}

export function App() {
  const [showEnvelope, setShowEnvelope] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('confirmed') !== '1' && !params.get('memory');
  });

  const [initialMemoryMember] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('memory') || '';
  });

  const [isAdmin] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('admin') === '1';
  });

  const [snowIntensity, setSnowIntensity] = useState<SnowIntensity>('light');
  const [musicOn, setMusicOn] = useState(false);

  const [passengerName, setPassengerName] = useState<string>(() => getInitialRecipientName());
  const [selectedTimeId, setSelectedTimeId] = useState<string>(TIME_OPTIONS[1].id);
  const [customTime, setCustomTime] = useState<string>(TIME_OPTIONS[1].defaultTime);
  const [selectedLocationIds, setSelectedLocationIds] = useState<string[]>([]);
  const [selectedActivityIds, setSelectedActivityIds] = useState<string[]>([
    LOCKED_ACTIVITY_ID,
    'secret-santa',
    'photobooth',
    'checkin-tree',
  ]);

  const [status, setStatus] = useState<RsvpStatus>('going');
  const [note, setNote] = useState('');
  const [wishlist, setWishlist] = useState('');
  const [mission, setMission] = useState<string>(() => pickInitialMandatoryMission());
  const [hasSwappedMandatory, setHasSwappedMandatory] = useState(false);
  const [bonusMission, setBonusMission] = useState<string>(() => pickNormalMission());
  const [secretMission, setSecretMission] = useState<string>('');
  const [groupMission, setGroupMission] = useState<string>(() =>
    pickRandomFrom(GROUP_MISSIONS)
  );
  const [isRollingMandatory, setIsRollingMandatory] = useState(false);
  const [rollingMandatoryText, setRollingMandatoryText] = useState<string | null>(null);
  const [isRollingNormal, setIsRollingNormal] = useState(false);
  const [rollingNormalText, setRollingNormalText] = useState<string | null>(null);
  const [isRollingGroup, setIsRollingGroup] = useState(false);
  const [rollingGroupText, setRollingGroupText] = useState<string | null>(null);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const [activeMapLocation, setActiveMapLocation] = useState<LocationOption | null>(null);
  const [showLockedActivityAlert, setShowLockedActivityAlert] = useState(false);
  const [showSundayBlockedAlert, setShowSundayBlockedAlert] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [summaryInitialTab, setSummaryInitialTab] = useState<'standard' | 'ultimate'>('standard');
  const [showSecretSantaModal, setShowSecretSantaModal] = useState(false);
  const [showSpinWheelModal, setShowSpinWheelModal] = useState(false);
  const [activeCrewDetail, setActiveCrewDetail] = useState<CrewCheckIn | null>(null);
  const [savedTicketPreview, setSavedTicketPreview] = useState<{
    dataUrl: string;
    filename: string;
  } | null>(null);
  const [isLockedFormExpanded, setIsLockedFormExpanded] = useState(false);
  const [isBatchDownloading, setIsBatchDownloading] = useState(false);
  const [batchProgress, setBatchProgress] = useState('');
  const [isTogglingReveal, setIsTogglingReveal] = useState(false);
  const timeAtmosphere = useMemo(() => getTimeOfDayAtmosphere(), []);

  const [crewList, setCrewList] = useState<CrewCheckIn[]>(() => loadLocalCrew());
  const [isUltimateRevealed, setIsUltimateRevealed] = useState<boolean>(
    () => loadLocalCrew().length >= 6
  );
  const [venueSuggestions, setVenueSuggestions] = useState<VenueSuggestion[]>(() =>
    loadLocalSuggestions()
  );
  const [showSuggestForm, setShowSuggestForm] = useState(false);
  const [suggestCategory, setSuggestCategory] = useState<LocationCategory>('eat');
  const [suggestName, setSuggestName] = useState('');
  const [suggestAddress, setSuggestAddress] = useState('');
  const [suggestLink, setSuggestLink] = useState('');
  const [isSavingSuggestion, setIsSavingSuggestion] = useState(false);

  const [showSuggestActForm, setShowSuggestActForm] = useState(false);
  const [suggestActName, setSuggestActName] = useState('');
  const [isSavingActSuggestion, setIsSavingActSuggestion] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [toast, setToast] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const ticketRef = useRef<HTMLDivElement | null>(null);
  const ticketPanelRef = useRef<HTMLDivElement | null>(null);
  const hasCelebratedFullCrewRef = useRef(false);

  const fireFullCrewFireworks = useCallback(() => {
    musicBox.playFullCrewFanfare();
    const colors = ['#F5D692', '#D63631', '#2E9E6B', '#FAF4E8', '#E6B64E'];
    const bursts = [
      { delay: 0, x: 0.22, y: 0.55, count: 65, spread: 75 },
      { delay: 280, x: 0.78, y: 0.52, count: 65, spread: 75 },
      { delay: 560, x: 0.5, y: 0.35, count: 95, spread: 105 },
      { delay: 980, x: 0.3, y: 0.4, count: 60, spread: 80 },
      { delay: 1320, x: 0.7, y: 0.38, count: 60, spread: 80 },
      { delay: 1750, x: 0.5, y: 0.45, count: 110, spread: 120 },
    ];
    bursts.forEach((b) => {
      window.setTimeout(() => {
        confetti({
          particleCount: b.count,
          spread: b.spread,
          startVelocity: 38,
          origin: { x: b.x, y: b.y },
          colors,
        });
      }, b.delay);
    });
  }, []);

  // Hydrate ticket from shared URL query params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qTo = params.get('to') || params.get('name');
    const qTime = params.get('time');
    const qHour = params.get('hour');
    const qLoc = params.get('loc');
    const qAct = params.get('act');
    const qStatus = params.get('status') as RsvpStatus | null;
    const qNote = params.get('note');
    const qWish = params.get('wish');
    const qMission = params.get('mission');
    const qBonusMission = params.get('bmission');
    const qSecretMission = params.get('smission');
    const qGroupMission = params.get('gmission');
    const qConfirmed = params.get('confirmed');

    if (qTo) {
      const matched = resolveGuestProfile(qTo);
      setPassengerName(matched ? matched.name : qTo);
    }
    if (qTime) {
      const matchedTime = TIME_OPTIONS.find((t) => t.id === qTime);
      if (matchedTime) {
        setSelectedTimeId(matchedTime.id);
        if (!qHour) setCustomTime(matchedTime.defaultTime);
      }
    }
    if (qHour) setCustomTime(qHour);
    if (qLoc) {
      const validLocs = qLoc
        .split(',')
        .filter((id) => LOCATION_OPTIONS.some((l) => l.id === id) || id.startsWith('sug_'));
      if (validLocs.length > 0) setSelectedLocationIds(validLocs);
    }
    if (qAct) {
      const valid = qAct
        .split(',')
        .filter((id) => ACTIVITY_OPTIONS.some((a) => a.id === id) || id.startsWith('sug_'));
      if (valid.length > 0) {
        setSelectedActivityIds(
          valid.includes(LOCKED_ACTIVITY_ID) ? valid : [LOCKED_ACTIVITY_ID, ...valid]
        );
      }
    }
    if (qStatus && ['going', 'online', 'maybe', 'declined'].includes(qStatus)) {
      setStatus(qStatus);
    }
    if (qNote) setNote(qNote);
    if (qWish) setWishlist(qWish);
    if (qMission) setMission(qMission);
    if (qBonusMission) setBonusMission(qBonusMission);
    if (qSecretMission) setSecretMission(qSecretMission);
    if (qGroupMission) setGroupMission(qGroupMission);
    if (qConfirmed === '1') setIsConfirmed(true);

    // If opened via personalized Boarding Pass QR (?memory=<slug>), jump straight to that member's album
    const qMemory = params.get('memory');
    if (qMemory) {
      const matchedMember = resolveGuestProfile(qMemory);
      if (matchedMember && !qTo) {
        setPassengerName(matchedMember.name);
      }
      window.setTimeout(() => {
        document
          .getElementById('memory-wall')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 260);
    }
  }, []);

  const fetchCrewList = useCallback(async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const res = await fetch('/api/rsvp', { cache: 'no-store' });
      if (!res.ok) throw new Error('API unavailable');
      const data = (await res.json()) as {
        storage: 'cloud' | 'none' | 'error';
        isRevealed?: boolean;
        entries?: CrewCheckIn[];
      };
      if (data.storage === 'cloud' && Array.isArray(data.entries)) {
        setCrewList(data.entries);
        setIsUltimateRevealed(Boolean(data.isRevealed));
        saveLocalCrew(data.entries);
      } else {
        const local = loadLocalCrew();
        setCrewList(local);
        setIsUltimateRevealed(local.length >= 6);
      }
    } catch {
      const local = loadLocalCrew();
      setCrewList(local);
      setIsUltimateRevealed(local.length >= 6);
    } finally {
      if (!silent) setIsRefreshing(false);
    }
  }, []);

  const fetchSuggestions = useCallback(async () => {
    try {
      const res = await fetch('/api/suggestions', { cache: 'no-store' });
      if (!res.ok) throw new Error('Suggestions unavailable');
      const data = (await res.json()) as {
        storage: 'cloud' | 'none' | 'error';
        entries?: VenueSuggestion[];
      };
      if (data.storage === 'cloud' && Array.isArray(data.entries)) {
        setVenueSuggestions(data.entries);
        saveLocalSuggestions(data.entries);
      } else {
        setVenueSuggestions(loadLocalSuggestions());
      }
    } catch {
      setVenueSuggestions(loadLocalSuggestions());
    }
  }, []);

  useEffect(() => {
    void fetchCrewList(true);
    void fetchSuggestions();
  }, [fetchCrewList, fetchSuggestions]);

  useEffect(() => {
    return () => {
      musicBox.stop();
    };
  }, []);

  // Prevent background page scroll bleed on mobile whenever a modal is open
  const anyModalOpen =
    Boolean(activeMapLocation) ||
    Boolean(activeCrewDetail) ||
    Boolean(savedTicketPreview) ||
    showLockedActivityAlert ||
    showSundayBlockedAlert ||
    showSummaryModal ||
    showSecretSantaModal ||
    showSpinWheelModal;

  useEffect(() => {
    if (!anyModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [anyModalOpen]);

  // Trigger special holiday fireworks celebration once all 6/6 Nhóm Keke members check in!
  useEffect(() => {
    if (!showEnvelope && crewList.length >= 6 && !hasCelebratedFullCrewRef.current) {
      hasCelebratedFullCrewRef.current = true;
      fireFullCrewFireworks();
      setToast('FULL CREW 6/6! Toàn bộ Nhóm Keke đã chốt kèo — sẵn sàng khởi hành!');
      window.setTimeout(() => {
        setToast((prev) =>
          prev === 'FULL CREW 6/6! Toàn bộ Nhóm Keke đã chốt kèo — sẵn sàng khởi hành!'
            ? null
            : prev
        );
      }, 4500);
    } else if (crewList.length < 6) {
      hasCelebratedFullCrewRef.current = false;
    }
  }, [crewList.length, showEnvelope, fireFullCrewFireworks]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  const handleOpenEnvelope = (withMusic: boolean) => {
    setShowEnvelope(false);
    if (withMusic) {
      musicBox.start();
      setMusicOn(true);
    }
  };

  const toggleMusic = () => {
    if (musicOn) {
      musicBox.stop();
      setMusicOn(false);
    } else {
      musicBox.start();
      setMusicOn(true);
      showToast('Đang phát nhạc hộp Giáng sinh');
    }
  };

  const cycleSnow = () => {
    setSnowIntensity((prev) => {
      if (prev === 'light') return 'heavy';
      if (prev === 'heavy') return 'off';
      return 'light';
    });
  };

  const guestProfile = useMemo(
    () => resolveGuestProfile(passengerName),
    [passengerName]
  );

  const selectedTime = useMemo(
    () => TIME_OPTIONS.find((t) => t.id === selectedTimeId) ?? TIME_OPTIONS[0],
    [selectedTimeId]
  );

  const customLocations = useMemo<LocationOption[]>(() => {
    return venueSuggestions
      .filter((s): s is VenueSuggestion & { category: LocationCategory } => s.category !== 'activity')
      .map((s) => {
        const profile = resolveGuestProfile(s.suggestedBy);
        const query = s.address ? `${s.name}, ${s.address}` : s.name;
        return {
          id: s.id,
          code: s.category === 'eat' ? 'AN+' : s.category === 'cafe' ? 'CF+' : 'VC+',
          category: s.category,
          name: s.name,
          subtitle: `Gợi ý bởi ${profile?.tabLabel ?? s.suggestedBy}`,
          address: s.address || undefined,
          mapUrl:
            s.mapUrl ||
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
          mapEmbedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(query)}&hl=vi&z=16&output=embed`,
          tiktokUrl: s.tiktokUrl || undefined,
          isCustom: true,
          suggestedBy: s.suggestedBy,
        };
      });
  }, [venueSuggestions]);

  const customActivities = useMemo<ActivityOption[]>(() => {
    return venueSuggestions
      .filter((s) => s.category === 'activity')
      .map((s) => ({
        id: s.id,
        name: s.name,
        shortName: s.name,
      }));
  }, [venueSuggestions]);

  const allLocations = useMemo<LocationOption[]>(
    () => [...LOCATION_OPTIONS, ...customLocations],
    [customLocations]
  );

  const allActivities = useMemo<ActivityOption[]>(
    () => [...ACTIVITY_OPTIONS, ...customActivities],
    [customActivities]
  );

  const selectedLocations = useMemo<LocationOption[]>(() => {
    return selectedLocationIds
      .map((id) => allLocations.find((l) => l.id === id))
      .filter((loc): loc is LocationOption => Boolean(loc));
  }, [selectedLocationIds, allLocations]);

  const primaryLocCode = selectedLocations[0]?.code ?? 'FLX';

  const bookingCode = useMemo(
    () => generateBookingCode(passengerName, primaryLocCode, selectedTimeId),
    [passengerName, primaryLocCode, selectedTimeId]
  );

  const groupSummary = useMemo(
    () => computeGroupVoteSummary(crewList, undefined, allLocations, allActivities),
    [crewList, allLocations, allActivities]
  );
  const ultimateSummary = useMemo(
    () => computeUltimateVoteSummary(crewList, isUltimateRevealed, allLocations, allActivities),
    [crewList, isUltimateRevealed, allLocations, allActivities]
  );

  // Rule 4: Check if the currently selected guest has already submitted & locked their vote
  const existingMemberSubmission = useMemo(() => {
    const clean = passengerName.trim().toLowerCase();
    if (!clean) return null;
    return crewList.find((m) => m.name.trim().toLowerCase() === clean) ?? null;
  }, [crewList, passengerName]);

  const isVoteLocked = Boolean(existingMemberSubmission);
  const hydratedLockedIdRef = useRef<string | null>(null);

  // Auto-hydrate locked Boarding Pass whenever existingMemberSubmission arrives from Redis (e.g. reload or ?to= link)
  useEffect(() => {
    if (!existingMemberSubmission) {
      hydratedLockedIdRef.current = null;
      return;
    }
    if (hydratedLockedIdRef.current === existingMemberSubmission.id) return;
    hydratedLockedIdRef.current = existingMemberSubmission.id;

    setStatus(existingMemberSubmission.status);
    setSelectedTimeId(existingMemberSubmission.timeId);
    const matchedTime = TIME_OPTIONS.find((t) => t.id === existingMemberSubmission.timeId);
    setCustomTime(existingMemberSubmission.customTime || matchedTime?.defaultTime || '19:00');
    setSelectedLocationIds(existingMemberSubmission.locationIds || []);
    const acts = existingMemberSubmission.activityIds || [];
    setSelectedActivityIds(
      acts.includes(LOCKED_ACTIVITY_ID) ? acts : [LOCKED_ACTIVITY_ID, ...acts]
    );
    setNote(existingMemberSubmission.note || '');
    setWishlist(existingMemberSubmission.wishlist || '');
    if (existingMemberSubmission.mission) {
      if (existingMemberSubmission.mission.includes(' + ')) {
        const [first, ...rest] = existingMemberSubmission.mission.split(' + ');
        setMission(first);
        setBonusMission(rest.join(' + '));
      } else {
        setMission(existingMemberSubmission.mission);
        setBonusMission('');
      }
    }
    setSecretMission(existingMemberSubmission.secretMission || '');
    if (existingMemberSubmission.groupMission) {
      setGroupMission(existingMemberSubmission.groupMission);
    }
    setIsConfirmed(true);
    setIsLockedFormExpanded(false);
  }, [existingMemberSubmission]);

  const openSummaryModal = (tab: 'standard' | 'ultimate' = 'standard') => {
    setSummaryInitialTab(tab);
    setShowSummaryModal(true);
  };

  const handleSelectDate = (timeOptionId: string) => {
    if (isVoteLocked) {
      showToast('Phiếu này đã chốt và khóa cố định — không thể sửa lại');
      return;
    }
    if (timeOptionId === 'dec-27') {
      setShowSundayBlockedAlert(true);
      return;
    }
    const found = TIME_OPTIONS.find((t) => t.id === timeOptionId);
    setSelectedTimeId(timeOptionId);
    if (found) setCustomTime(found.defaultTime);
    setIsConfirmed(false);
  };

  const toggleLocation = (id: string) => {
    if (isVoteLocked) {
      showToast('Phiếu này đã chốt và khóa cố định — không thể sửa lại');
      return;
    }
    setIsConfirmed(false);
    setSelectedLocationIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Track challenges already claimed by OTHER members in crewList
  // so each member gets distinct challenges (resets cleanly on the 6th member!)
  const usedByOtherMembers = useMemo(() => {
    const me = passengerName.trim().toLowerCase();
    const others = crewList.filter((m) => m.name.trim().toLowerCase() !== me);
    const usedNormals: string[] = [];
    const usedSecrets: string[] = [];

    for (const m of others) {
      if (m.mission) {
        const parts = m.mission.split(' + ');
        if (parts[1]) usedNormals.push(parts[1].trim());
      }
      if (m.secretMission) {
        usedSecrets.push(m.secretMission.trim());
      }
    }
    return { usedNormals, usedSecrets };
  }, [crewList, passengerName]);

  // If crewList loads and current bonusMission collides with an earlier member (while unconfirmed), auto-pick an unused one
  useEffect(() => {
    if (isConfirmed) return;
    if (
      usedByOtherMembers.usedNormals.length > 0 &&
      usedByOtherMembers.usedNormals.includes(bonusMission)
    ) {
      setBonusMission(pickNormalMission(bonusMission, usedByOtherMembers.usedNormals));
    }
  }, [usedByOtherMembers.usedNormals, bonusMission, isConfirmed]);

  const toggleActivity = (id: string) => {
    if (id === LOCKED_ACTIVITY_ID) {
      setShowLockedActivityAlert(true);
      return;
    }
    if (isVoteLocked) {
      showToast('Phiếu này đã chốt và khóa cố định — không thể sửa lại');
      return;
    }
    setIsConfirmed(false);
    setSelectedActivityIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const runRollingDelay = (
    pool: string[],
    setRolling: (v: boolean) => void,
    setPreview: (v: string | null) => void,
    onFinish: () => void
  ) => {
    setRolling(true);
    const totalSteps = 5;
    let step = 0;

    const tick = () => {
      if (step < totalSteps) {
        const sample = pool[Math.floor(Math.random() * pool.length)] ?? pool[0];
        setPreview(sample);
        step += 1;
        window.setTimeout(tick, 90);
      } else {
        setPreview(null);
        setRolling(false);
        onFinish();
      }
    };

    tick();
  };

  // Challenge #1: Swaps among the 3 mandatory questions (1st swap from Q2/Q3 traps into Q1 Crush!)
  const handleSwapMandatoryMission = () => {
    if (isRollingMandatory || isVoteLocked) return;
    setIsConfirmed(false);
    const nextMandatory = swapMandatoryMission(mission, !hasSwappedMandatory);

    runRollingDelay(
      SPECIAL_LOCKED_MISSIONS,
      setIsRollingMandatory,
      setRollingMandatoryText,
      () => {
        setMission(nextMandatory);
        setHasSwappedMandatory(true);
        musicBox.playDiceSfx(nextMandatory === CRUSH_TRAP_MISSION);
        showToast('Đã đổi thử thách cá nhân #1');
      }
    );
  };

  // Challenge #2: Swaps among normal challenges, prioritizing ones unused by previous members
  const handleSwapNormalMission = () => {
    if (isRollingNormal || isVoteLocked) return;
    setIsConfirmed(false);
    const nextNormal = pickNormalMission(bonusMission, usedByOtherMembers.usedNormals);
    runRollingDelay(
      NORMAL_CHRISTMAS_MISSIONS,
      setIsRollingNormal,
      setRollingNormalText,
      () => {
        setBonusMission(nextNormal);
        musicBox.playDiceSfx(false);
        showToast('Đã đổi thử thách cá nhân #2');
      }
    );
  };

  const handleDrawGroupMission = () => {
    if (isRollingGroup || isVoteLocked) return;
    setIsConfirmed(false);
    const nextGroup = pickRandomFrom(GROUP_MISSIONS, groupMission);
    runRollingDelay(GROUP_MISSIONS, setIsRollingGroup, setRollingGroupText, () => {
      setGroupMission(nextGroup);
      musicBox.playDiceSfx(false);
      showToast('Đã đổi thử thách cho cả Nhóm Keke');
    });
  };

  const handleRandomize = () => {
    if (isVoteLocked) {
      showToast('Phiếu của bạn đã khóa — chọn thành viên khác chưa chốt để thử gợi ý nhé');
      return;
    }
    const randTime = TIME_OPTIONS[Math.floor(Math.random() * TIME_OPTIONS.length)];
    const pickOneByCategory = (cat: 'eat' | 'cafe' | 'play') => {
      const pool = LOCATION_OPTIONS.filter((l) => l.category === cat);
      return pool[Math.floor(Math.random() * pool.length)];
    };
    const chosenLocs = [
      pickOneByCategory('eat'),
      pickOneByCategory('cafe'),
      pickOneByCategory('play'),
    ].filter((l): l is LocationOption => Boolean(l));
    const shuffledActs = ACTIVITY_OPTIONS.filter((a) => !a.locked).sort(
      () => Math.random() - 0.5
    );

    setSelectedTimeId(randTime.id);
    setCustomTime(randTime.defaultTime);
    setSelectedLocationIds(chosenLocs.map((l) => l.id));
    setSelectedActivityIds([
      LOCKED_ACTIVITY_ID,
      ...shuffledActs.slice(0, 3).map((a) => a.id),
    ]);
    const nextMandatory = swapMandatoryMission(mission, !hasSwappedMandatory);
    setMission(nextMandatory);
    setHasSwappedMandatory(true);
    setBonusMission(pickNormalMission(bonusMission, usedByOtherMembers.usedNormals));
    setGroupMission(pickRandomFrom(GROUP_MISSIONS, groupMission));
    musicBox.playDiceSfx(nextMandatory === CRUSH_TRAP_MISSION);
    setIsConfirmed(false);
    showToast(`Gợi ý: ${chosenLocs.map((l) => l.name).join(' → ')}`);
  };

  const handleConfirmTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = passengerName.trim();
    if (!cleanName) {
      showToast('Hãy chọn tên của bạn ở Mục 1 trước nhé');
      window.scrollTo({ top: 140, behavior: 'smooth' });
      return;
    }

    // Rule 4: Once submitted, a member's vote is permanently locked
    if (existingMemberSubmission) {
      showToast('Bạn đã nộp phiếu rồi — không thể sửa lại lựa chọn!');
      return;
    }

    const activeMission = mission || pickInitialMandatoryMission();
    const activeNormal =
      bonusMission || pickNormalMission(undefined, usedByOtherMembers.usedNormals);
    const newlyUnlockedSecret = !secretMission;
    const activeSecret =
      secretMission || pickSecretMission(usedByOtherMembers.usedSecrets);
    const combinedMission = `${activeMission} + ${activeNormal}`;
    const activeGroupMission = groupMission || pickRandomFrom(GROUP_MISSIONS);

    if (!mission) setMission(activeMission);
    if (!bonusMission) setBonusMission(activeNormal);
    if (!secretMission) setSecretMission(activeSecret);
    if (!groupMission) setGroupMission(activeGroupMission);

    // Local fallback order + secret multiplier (overwritten by authoritative server response)
    const usedOrders = new Set(
      crewList.map((m) => Number(m.submissionOrder)).filter((n) => n >= 1 && n <= 6)
    );
    let localOrder = 1;
    while (usedOrders.has(localOrder) && localOrder <= 6) {
      localOrder += 1;
    }
    const localPool = getOrCreateLocalTimePool();
    const localTimeMultiplier = localPool[(localOrder - 1) % localPool.length] ?? 1.0;

    const payload: CrewCheckIn = {
      id: cleanName.toLowerCase(),
      name: cleanName,
      status,
      timeId: selectedTimeId,
      customTime: customTime.trim() || selectedTime.defaultTime,
      locationIds: selectedLocationIds,
      activityIds: selectedActivityIds,
      note: note.trim(),
      wishlist: wishlist.trim(),
      mission: combinedMission,
      secretMission: activeSecret,
      groupMission: activeGroupMission,
      vipPerk: (guestProfile ?? DEFAULT_GUEST_PROFILE).vipPerk,
      submissionOrder: localOrder,
      timeMultiplier: localTimeMultiplier,
      updatedAt: new Date().toISOString(),
    };

    setIsSaving(true);
    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.status === 409) {
        const conflictData = (await res.json()) as {
          error?: string;
          isRevealed?: boolean;
          entries?: CrewCheckIn[];
        };
        if (Array.isArray(conflictData.entries)) {
          setCrewList(conflictData.entries);
          setIsUltimateRevealed(Boolean(conflictData.isRevealed));
          saveLocalCrew(conflictData.entries);
        }
        showToast(conflictData.error || 'Bạn đã nộp phiếu rồi — không thể sửa lại lựa chọn!');
        return;
      }

      setIsConfirmed(true);
      musicBox.playStampSfx();
      confetti({
        particleCount: 85,
        spread: 74,
        origin: { y: 0.65 },
        colors: [guestProfile?.accentHex ?? '#A62626', '#D8B162', '#FAF4E8', '#1E7F53'],
      });

      if (res.ok) {
        const data = (await res.json()) as {
          storage: 'cloud' | 'none' | 'error';
          isRevealed?: boolean;
          entries?: CrewCheckIn[];
        };
        if (data.storage === 'cloud' && Array.isArray(data.entries)) {
          setCrewList(data.entries);
          setIsUltimateRevealed(Boolean(data.isRevealed));
          saveLocalCrew(data.entries);
          showToast(
            newlyUnlockedSecret
              ? 'Đã khóa phiếu & mở khóa Thử thách bí mật #3 trên tấm vé!'
              : 'Đã chốt vé lên bảng Nhóm Keke'
          );
          return;
        }
      }

      // Local-only fallback when running without cloud Redis
      setCrewList((prev) => {
        const next = [...prev, payload];
        saveLocalCrew(next);
        setIsUltimateRevealed(next.length >= 6);
        return next;
      });
      showToast(
        newlyUnlockedSecret
          ? 'Đã đóng dấu vé & mở khóa Thử thách bí mật #3!'
          : 'Đã đóng dấu Boarding Pass thành công'
      );
    } catch {
      setIsConfirmed(true);
      musicBox.playStampSfx();
      setCrewList((prev) => {
        const next = [...prev, payload];
        saveLocalCrew(next);
        setIsUltimateRevealed(next.length >= 6);
        return next;
      });
      showToast(
        newlyUnlockedSecret
          ? 'Đã đóng dấu vé & mở khóa Thử thách bí mật #3!'
          : 'Đã đóng dấu Boarding Pass thành công'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const buildShareUrl = () => {
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set(
      'to',
      guestProfile ? guestProfile.slug : passengerName.trim() || 'Thành Viên Keke'
    );
    url.searchParams.set('time', selectedTimeId);
    url.searchParams.set('hour', customTime.trim() || selectedTime.defaultTime);
    if (selectedLocationIds.length > 0) {
      url.searchParams.set('loc', selectedLocationIds.join(','));
    }
    url.searchParams.set('act', selectedActivityIds.join(','));
    url.searchParams.set('status', status);
    if (note.trim()) url.searchParams.set('note', note.trim());
    if (wishlist.trim()) url.searchParams.set('wish', wishlist.trim());
    if (mission) url.searchParams.set('mission', mission);
    if (bonusMission) url.searchParams.set('bmission', bonusMission);
    if (isConfirmed && secretMission) url.searchParams.set('smission', secretMission);
    if (groupMission) url.searchParams.set('gmission', groupMission);
    url.searchParams.set('confirmed', isConfirmed ? '1' : '0');
    return url.toString();
  };

  const handleCopySummary = async () => {
    const statusText =
      status === 'going'
        ? 'Chắc chắn đi'
        : status === 'online'
          ? 'Tham gia online'
          : status === 'maybe'
            ? '90% sẽ đi'
            : 'Tiếc quá bận rồi';
    const locRoute =
      selectedLocations.length > 0
        ? selectedLocations.map((l) => l.name).join(' → ')
        : 'Đi đâu cũng được';
    const actList = allActivities
      .filter((a) => selectedActivityIds.includes(a.id))
      .map((a) => a.shortName)
      .join(', ');

    const lines = [
      `XMAS EXPRESS 2026 — NHÓM KEKE`,
      `Thành viên: ${passengerName.trim() || 'Thành viên Keke'} — ${statusText}`,
      `Thời gian: ${selectedTime.dayOfWeek}, ${selectedTime.dateLabel} · ${customTime.trim() || selectedTime.defaultTime}`,
      `Lịch trình: ${locRoute}`,
      `Hoạt động: ${actList || 'Tùy cơ ứng biến'}`,
      mission ? `Thử thách cá nhân #1: ${mission}` : null,
      bonusMission ? `Thử thách cá nhân #2: ${bonusMission}` : null,
      isConfirmed && secretMission ? `Thử thách bí mật #3: ${secretMission}` : null,
      groupMission ? `Thử thách Nhóm Keke: ${groupMission}` : null,
      wishlist.trim() ? `Wishlist: ${wishlist.trim()}` : null,
      note.trim() ? `Lời nhắn: "${note.trim()}"` : null,
      `Link vé: ${buildShareUrl()}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      showToast('Đã copy chốt kèo — dán vào nhóm chat nhé');
    } catch {
      showToast('Không thể copy tự động, bạn thử lại nhé');
    }
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(buildShareUrl());
      showToast('Đã copy link vé');
    } catch {
      showToast('Không thể copy link tự động');
    }
  };

  const handleDownloadTicket = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      const dataUrl = await renderBoardingPassPng({
        passengerName,
        guestProfile,
        selectedTime,
        customTime,
        selectedLocations,
        selectedActivityIds,
        allActivities,
        status,
        wishlist,
        note,
        mission,
        bonusMission,
        secretMission,
        groupMission,
        isConfirmed,
        bookingCode,
      });
      const slug = (passengerName.trim() || 'keke')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .toLowerCase();
      const filename = `xmas-keke-pass-${slug}.png`;

      const ua = navigator.userAgent || '';
      const isInAppOrIOS =
        /iPhone|iPad|iPod/i.test(ua) ||
        /Zalo|FBAN|FBAV|Instagram|Line|MicroMessenger/i.test(ua);

      if (isInAppOrIOS) {
        // iOS Safari & Zalo/Messenger in-app browsers often block silent <a download>:
        // show a crisp save-sheet where 1-tap Share/Save or long-press works 100% reliably!
        setSavedTicketPreview({ dataUrl, filename });
        showToast('Nhấn “Lưu / Chia sẻ” hoặc giữ vào ảnh vé để lưu về máy!');
      } else {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = filename;
        link.href = blobUrl;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
        showToast('Đã tải ảnh vé HD sắc nét (9:20)!');
      }
    } catch {
      showToast('Bạn có thể chụp màn hình tấm vé nhé');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleNativeShareSavedTicket = async () => {
    if (!savedTicketPreview) return;
    try {
      const res = await fetch(savedTicketPreview.dataUrl);
      const blob = await res.blob();
      const file = new File([blob], savedTicketPreview.filename, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] }) && navigator.share) {
        await navigator.share({
          files: [file],
          title: 'XMAS EXPRESS 2026 · Nhóm Keke',
        });
        return;
      }
      // Fallback direct download if Web Share API isn't supported
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = savedTicketPreview.filename;
      link.href = blobUrl;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
      showToast('Đã tải ảnh vé về máy!');
    } catch {
      // User cancelled share sheet — keep preview open so they can long-press save
    }
  };

  // Admin-only batch export: downloads unified 1240x2000px print-ready PNGs for all checked-in members
  const handleBatchDownloadPrintTickets = async () => {
    if (!isAdmin || crewList.length === 0 || isBatchDownloading) return;
    setIsBatchDownloading(true);
    try {
      const sortedCrew = [...crewList].sort(
        (a, b) => (a.submissionOrder ?? 99) - (b.submissionOrder ?? 99)
      );
      for (let i = 0; i < sortedCrew.length; i++) {
        const member = sortedCrew[i];
        setBatchProgress(`${i + 1}/${sortedCrew.length}`);
        const memberProfile = resolveGuestProfile(member.name);
        const memberTime =
          TIME_OPTIONS.find((t) => t.id === member.timeId) ?? TIME_OPTIONS[0];
        const memberLocations = (member.locationIds || [])
          .map((id) => allLocations.find((l) => l.id === id))
          .filter((l): l is LocationOption => Boolean(l));
        let primaryMission = member.mission || '';
        let secondMission = '';
        if (primaryMission.includes(' + ')) {
          const [first, ...rest] = primaryMission.split(' + ');
          primaryMission = first;
          secondMission = rest.join(' + ');
        }
        const memberCode = generateBookingCode(
          member.name,
          memberLocations[0]?.code ?? 'FLX',
          member.timeId
        );

        const dataUrl = await renderBoardingPassPng(
          {
            passengerName: member.name,
            guestProfile: memberProfile,
            selectedTime: memberTime,
            customTime: member.customTime || memberTime.defaultTime,
            selectedLocations: memberLocations,
            selectedActivityIds: member.activityIds.includes(LOCKED_ACTIVITY_ID)
              ? member.activityIds
              : [LOCKED_ACTIVITY_ID, ...member.activityIds],
            allActivities,
            status: member.status,
            wishlist: member.wishlist || '',
            note: member.note || '',
            mission: primaryMission,
            bonusMission: secondMission || undefined,
            secretMission: member.secretMission || undefined,
            groupMission: member.groupMission || GROUP_MISSIONS[0],
            isConfirmed: true,
            bookingCode: memberCode,
          },
          { mode: 'print' }
        );

        const slug = (memberProfile?.tabLabel ?? member.name)
          .trim()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-zA-Z0-9]+/g, '-')
          .toLowerCase();
        const link = document.createElement('a');
        link.download = `ve-in-${String(i + 1).padStart(2, '0')}-${slug}.png`;
        link.href = dataUrl;
        link.click();

        if (i < sortedCrew.length - 1) {
          await new Promise((resolve) => window.setTimeout(resolve, 280));
        }
      }
      // Also export the universal shared back side (exact 1:1 1860x3000px for duplex printing)
      setBatchProgress('mặt sau');
      await new Promise((resolve) => window.setTimeout(resolve, 280));
      const backDataUrl = await renderBoardingPassBackPng();
      const backLink = document.createElement('a');
      backLink.download = 've-in-mat-sau-chung.png';
      backLink.href = backDataUrl;
      backLink.click();

      showToast(
        `Đã tải trọn bộ ${sortedCrew.length} mặt trước + 1 mặt sau chung (9:20 · 1620×3600px)!`
      );
    } catch {
      showToast('Có lỗi khi xuất bộ vé, bạn thử lại nhé');
    } finally {
      setIsBatchDownloading(false);
      setBatchProgress('');
    }
  };

  const handleDownloadBackTicket = async () => {
    if (!isAdmin || isBatchDownloading) return;
    setIsBatchDownloading(true);
    setBatchProgress('mặt sau');
    try {
      const backDataUrl = await renderBoardingPassBackPng();
      const link = document.createElement('a');
      link.download = 've-in-mat-sau-chung.png';
      link.href = backDataUrl;
      link.click();
      showToast('Đã tải file mặt sau chung chuẩn in 9:20 (1620×3600px)!');
    } catch {
      showToast('Chưa thể xuất mặt sau lúc này, bạn thử lại nhé');
    } finally {
      setIsBatchDownloading(false);
      setBatchProgress('');
    }
  };

  const handlePreviewCrewMember = (member: CrewCheckIn) => {
    setPassengerName(member.name);
    setStatus(member.status);
    setSelectedTimeId(member.timeId);
    const matchedTime = TIME_OPTIONS.find((t) => t.id === member.timeId);
    setCustomTime(member.customTime || matchedTime?.defaultTime || '19:00');
    setSelectedLocationIds(member.locationIds);
    setSelectedActivityIds(
      member.activityIds.includes(LOCKED_ACTIVITY_ID)
        ? member.activityIds
        : [LOCKED_ACTIVITY_ID, ...member.activityIds]
    );
    setNote(member.note);
    setWishlist(member.wishlist || '');
    if (member.mission) {
      if (member.mission.includes(' + ')) {
        const [first, ...rest] = member.mission.split(' + ');
        setMission(first);
        setBonusMission(rest.join(' + '));
      } else {
        setMission(member.mission);
        setBonusMission('');
      }
    }
    setSecretMission(member.secretMission || '');
    if (member.groupMission) setGroupMission(member.groupMission);
    setIsConfirmed(true);
    window.scrollTo({ top: 180, behavior: 'smooth' });
    showToast(`Đang xem tấm vé của ${member.name}`);
  };

  const handleDeleteCrewMember = async (member: CrewCheckIn) => {
    if (!window.confirm(`Xóa kết quả check-in của "${member.name}"?`)) return;

    setCrewList((prev) => {
      const next = prev.filter((item) => item.id !== member.id && item.name !== member.name);
      saveLocalCrew(next);
      setIsUltimateRevealed(next.length >= 6);
      return next;
    });

    try {
      const res = await fetch(`/api/rsvp?id=${encodeURIComponent(member.name)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        const data = (await res.json()) as {
          storage: 'cloud' | 'none';
          isRevealed?: boolean;
          entries?: CrewCheckIn[];
        };
        if (data.storage === 'cloud' && Array.isArray(data.entries)) {
          setCrewList(data.entries);
          setIsUltimateRevealed(Boolean(data.isRevealed));
          saveLocalCrew(data.entries);
        }
      }
    } catch {
      // already deleted locally
    }
    showToast(`Đã xóa kết quả của ${member.name}`);
  };

  const handleAddSuggestion = async () => {
    const cleanName = suggestName.trim();
    if (!cleanName) {
      showToast('Hãy nhập tên quán hoặc địa điểm muốn gợi ý nhé');
      return;
    }

    const author = passengerName.trim() || 'Thành viên Keke';
    const cleanAddr = suggestAddress.trim();
    const cleanLink = suggestLink.trim();
    const isTikTok = /tiktok\.com/i.test(cleanLink);

    setIsSavingSuggestion(true);
    try {
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: suggestCategory,
          name: cleanName,
          address: cleanAddr,
          link: cleanLink,
          suggestedBy: author,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          storage?: 'cloud' | 'none';
          saved?: VenueSuggestion;
          entries?: VenueSuggestion[];
        };
        let addedId = data.saved?.id || '';
        if (data.storage === 'cloud' && Array.isArray(data.entries)) {
          setVenueSuggestions(data.entries);
          saveLocalSuggestions(data.entries);
        } else {
          addedId = `sug_local_${Date.now()}`;
          const localItem: VenueSuggestion = {
            id: addedId,
            category: suggestCategory,
            name: cleanName,
            address: cleanAddr,
            mapUrl: cleanLink && !isTikTok ? cleanLink : '',
            tiktokUrl: cleanLink && isTikTok ? cleanLink : '',
            suggestedBy: author,
            createdAt: new Date().toISOString(),
          };
          setVenueSuggestions((prev) => {
            const next = [localItem, ...prev];
            saveLocalSuggestions(next);
            return next;
          });
        }

        if (addedId && !isVoteLocked) {
          setSelectedLocationIds((prev) => (prev.includes(addedId) ? prev : [...prev, addedId]));
          setIsConfirmed(false);
        }

        setSuggestName('');
        setSuggestAddress('');
        setSuggestLink('');
        setShowSuggestForm(false);
        showToast(
          `Đã thêm “${cleanName}” — cả nhóm đã có thể chọn vote & tính điểm Ultimate Vote!`
        );
      } else {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error || 'Chưa thể lưu gợi ý lúc này, thử lại nhé');
      }
    } catch {
      const addedId = `sug_local_${Date.now()}`;
      const localItem: VenueSuggestion = {
        id: addedId,
        category: suggestCategory,
        name: cleanName,
        address: cleanAddr,
        mapUrl: cleanLink && !isTikTok ? cleanLink : '',
        tiktokUrl: cleanLink && isTikTok ? cleanLink : '',
        suggestedBy: author,
        createdAt: new Date().toISOString(),
      };
      setVenueSuggestions((prev) => {
        const next = [localItem, ...prev];
        saveLocalSuggestions(next);
        return next;
      });
      if (!isVoteLocked) {
        setSelectedLocationIds((prev) => (prev.includes(addedId) ? prev : [...prev, addedId]));
        setIsConfirmed(false);
      }
      setSuggestName('');
      setSuggestAddress('');
      setSuggestLink('');
      setShowSuggestForm(false);
      showToast(`Đã thêm “${cleanName}” vào danh sách bình chọn!`);
    } finally {
      setIsSavingSuggestion(false);
    }
  };

  const handleAddActivitySuggestion = async () => {
    const cleanName = suggestActName.trim();
    if (!cleanName) {
      showToast('Hãy nhập tên hoạt động muốn gợi ý nhé');
      return;
    }

    const author = passengerName.trim() || 'Thành viên Keke';
    setIsSavingActSuggestion(true);
    try {
      const res = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: 'activity',
          name: cleanName,
          suggestedBy: author,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          storage?: 'cloud' | 'none';
          saved?: VenueSuggestion;
          entries?: VenueSuggestion[];
        };
        let addedId = data.saved?.id || '';
        if (data.storage === 'cloud' && Array.isArray(data.entries)) {
          setVenueSuggestions(data.entries);
          saveLocalSuggestions(data.entries);
        } else {
          addedId = `sug_act_${Date.now()}`;
          const localItem: VenueSuggestion = {
            id: addedId,
            category: 'activity',
            name: cleanName,
            suggestedBy: author,
            createdAt: new Date().toISOString(),
          };
          setVenueSuggestions((prev) => {
            const next = [localItem, ...prev];
            saveLocalSuggestions(next);
            return next;
          });
        }

        if (addedId && !isVoteLocked) {
          setSelectedActivityIds((prev) => (prev.includes(addedId) ? prev : [...prev, addedId]));
          setIsConfirmed(false);
        }

        setSuggestActName('');
        setShowSuggestActForm(false);
        showToast(`Đã thêm hoạt động “${cleanName}” — cả nhóm có thể chọn vote ngay!`);
      } else {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error || 'Chưa thể lưu gợi ý lúc này, thử lại nhé');
      }
    } catch {
      const addedId = `sug_act_${Date.now()}`;
      const localItem: VenueSuggestion = {
        id: addedId,
        category: 'activity',
        name: cleanName,
        suggestedBy: author,
        createdAt: new Date().toISOString(),
      };
      setVenueSuggestions((prev) => {
        const next = [localItem, ...prev];
        saveLocalSuggestions(next);
        return next;
      });
      if (!isVoteLocked) {
        setSelectedActivityIds((prev) => (prev.includes(addedId) ? prev : [...prev, addedId]));
        setIsConfirmed(false);
      }
      setSuggestActName('');
      setShowSuggestActForm(false);
      showToast(`Đã thêm hoạt động “${cleanName}” vào danh sách!`);
    } finally {
      setIsSavingActSuggestion(false);
    }
  };

  const handleDeleteSuggestion = async (suggestion: VenueSuggestion) => {
    if (!window.confirm(`Xóa gợi ý "${suggestion.name}"?`)) return;

    setSelectedLocationIds((prev) => prev.filter((id) => id !== suggestion.id));
    setSelectedActivityIds((prev) => prev.filter((id) => id !== suggestion.id));
    setVenueSuggestions((prev) => {
      const next = prev.filter((item) => item.id !== suggestion.id);
      saveLocalSuggestions(next);
      return next;
    });

    try {
      const res = await fetch(`/api/suggestions?id=${encodeURIComponent(suggestion.id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        const data = (await res.json()) as {
          storage?: 'cloud' | 'none';
          entries?: VenueSuggestion[];
        };
        if (data.storage === 'cloud' && Array.isArray(data.entries)) {
          setVenueSuggestions(data.entries);
          saveLocalSuggestions(data.entries);
        }
      }
    } catch {
      // already removed locally
    }
    showToast(`Đã xóa gợi ý "${suggestion.name}"`);
  };

  const handleClearAllCrew = async () => {
    if (!window.confirm('Xóa toàn bộ danh sách check-in và tạo lượt Ultimate Vote mới?')) return;

    setCrewList([]);
    setIsUltimateRevealed(false);
    saveLocalCrew([]);
    try {
      window.localStorage.removeItem(LOCAL_POOL_KEY);
    } catch {
      // ignore
    }
    setIsConfirmed(false);
    setSecretMission('');

    try {
      await fetch('/api/rsvp?all=1', { method: 'DELETE' });
    } catch {
      // already cleared locally
    }
    showToast('Đã xóa toàn bộ kết quả & xáo trộn lại hệ số lượt mới');
  };

  const handleAdminSetUltimateReveal = async (reveal: boolean) => {
    if (!isAdmin || isTogglingReveal) return;
    setIsTogglingReveal(true);
    try {
      const res = await fetch('/api/rsvp', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set-ultimate-reveal', reveal }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          storage: 'cloud' | 'none';
          isRevealed?: boolean;
          entries?: CrewCheckIn[];
        };
        if (data.storage === 'cloud' && Array.isArray(data.entries)) {
          setCrewList(data.entries);
          setIsUltimateRevealed(Boolean(data.isRevealed));
          saveLocalCrew(data.entries);
          showToast(
            reveal
              ? 'Đã mở khóa kết quả Ultimate Vote (Admin)!'
              : 'Đã khóa lại Ultimate Vote chờ đủ 6/6 thành viên'
          );
          return;
        }
      }
      // Local fallback when running without cloud Redis
      setIsUltimateRevealed(reveal);
      showToast(
        reveal
          ? 'Đã mở khóa kết quả Ultimate Vote (Admin)!'
          : 'Đã khóa lại Ultimate Vote'
      );
    } catch {
      showToast('Không thể cập nhật trạng thái Ultimate Vote lúc này');
    } finally {
      setIsTogglingReveal(false);
    }
  };

  const snowLabel =
    snowIntensity === 'light' ? 'Tuyết nhẹ' : snowIntensity === 'heavy' ? 'Tuyết dày' : 'Tắt tuyết';

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0A1612] text-[#F8F4EC]">
      <SnowfallCanvas intensity={snowIntensity} />
      <SantaSleighFlyby />

      <AnimatePresence>
        {showEnvelope && (
          <EnvelopeIntro
            recipientName={passengerName.trim() || undefined}
            onOpen={handleOpenEnvelope}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeMapLocation && (
          <LocationDetailModal
            location={activeMapLocation}
            onClose={() => setActiveMapLocation(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSummaryModal && (
          <GroupSummaryModal
            summary={groupSummary}
            ultimateSummary={ultimateSummary}
            suggestions={venueSuggestions}
            isAdmin={isAdmin}
            isTogglingReveal={isTogglingReveal}
            onAdminSetUltimateReveal={(reveal) => void handleAdminSetUltimateReveal(reveal)}
            onDeleteSuggestion={isAdmin ? (s) => void handleDeleteSuggestion(s) : undefined}
            initialTab={summaryInitialTab}
            onClose={() => setShowSummaryModal(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSecretSantaModal && (
          <SecretSantaModal
            crewList={crewList}
            selectedGuestName={passengerName}
            isAdmin={isAdmin}
            onClose={() => setShowSecretSantaModal(false)}
            onNotify={showToast}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSpinWheelModal && (
          <SpinWheelModal onClose={() => setShowSpinWheelModal(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeCrewDetail && (
          <CheckInDetailModal
            member={activeCrewDetail}
            allLocations={allLocations}
            allActivities={allActivities}
            onPreviewOnTicket={handlePreviewCrewMember}
            onClose={() => setActiveCrewDetail(null)}
          />
        )}
      </AnimatePresence>

      {/* Mobile iOS / Zalo / Messenger reliable Ticket PNG Save Sheet */}
      <AnimatePresence>
        {savedTicketPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSavedTicketPreview(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 px-4 py-5 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92dvh] w-full max-w-sm flex-col overflow-hidden rounded-2xl border border-[#D8B162]/40 bg-[#0D1E17] p-4 text-center shadow-2xl"
            >
              <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#D8B162] uppercase">
                LƯU ẢNH VÉ HD · TỈ LỆ 9:20
              </p>
              <p className="mt-1 text-xs text-[#B8CBBF]">
                Bấm <strong>Lưu / Chia sẻ</strong> hoặc <strong>nhấn giữ vào ảnh</strong> → Lưu vào Ảnh
              </p>
              <div className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-xl bg-black/30 p-2">
                <img
                  src={savedTicketPreview.dataUrl}
                  alt="Christmas Boarding Pass Nhóm Keke"
                  className="mx-auto max-h-[60dvh] w-auto rounded-lg object-contain shadow-lg"
                />
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleNativeShareSavedTicket()}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#D8B162] px-4 py-2 text-xs font-bold text-[#0A1612] transition hover:bg-[#E7C378] active:scale-[0.99]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Lưu / Chia sẻ ảnh</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSavedTicketPreview(null)}
                  className="min-h-[42px] rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-[#FAF4E8] transition hover:bg-white/12"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Center-screen cheeky modal when trying to disable the default locked activity */}
      <AnimatePresence>
        {showLockedActivityAlert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowLockedActivityAlert(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 px-5 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 8 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl border border-[#D8B162]/50 bg-gradient-to-b from-[#162D22] to-[#0D1E17] p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
            >
              <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#D8B162] uppercase">
                NHÓM KEKE · THÔNG BÁO
              </p>
              <h3 className="mt-2.5 font-serif text-2xl leading-snug font-bold text-[#FAF4E8]">
                Hình phạt cho những người độc thân
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-[#B2C9BC]">
                Hoạt động <span className="font-semibold text-[#FAF4E8]">“Xem người ta yêu nhau kìa”</span> không thể tắt đâu nhé!
              </p>
              <button
                type="button"
                onClick={() => setShowLockedActivityAlert(false)}
                className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#D8B162] px-6 py-2 text-xs font-bold text-[#0A1612] shadow-md transition hover:bg-[#E7C378] active:scale-95"
              >
                Chấp nhận số phận
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Playful popup when trying to pick Sunday Dec 27 */}
      <AnimatePresence>
        {showSundayBlockedAlert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSundayBlockedAlert(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 px-5 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 8 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl border border-[#D8B162]/50 bg-gradient-to-b from-[#162D22] to-[#0D1E17] p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
            >
              <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#D8B162] uppercase">
                NHÓM KEKE · LƯU Ý NHỎ
              </p>
              <h3 className="mt-2.5 font-serif text-xl leading-snug font-bold text-[#FAF4E8]">
                Không thể chọn chủ nhật, Phương Linh không đi được 🦊
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-[#B2C9BC]">
                Chọn một ngày khác để cả Nhóm Keke tụ họp đầy đủ nhé!
              </p>
              <button
                type="button"
                onClick={() => setShowSundayBlockedAlert(false)}
                className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#D8B162] px-6 py-2 text-xs font-bold text-[#0A1612] shadow-md transition hover:bg-[#E7C378] active:scale-95"
              >
                Chọn ngày khác
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle time-of-day atmospheric sky tint (morning / afternoon / evening / late-night) */}
      <TimeOfDaySkyBackdrop
        skyGradient={timeAtmosphere.skyGradient}
        showStars={timeAtmosphere.showStars}
        showCrescent={timeAtmosphere.showCrescent}
      />

      {/* Subtle ambient top glow tinted softly to selected guest's theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[420px] transition-opacity duration-500"
        style={{
          background: `radial-gradient(ellipse at top, ${guestProfile?.accentHex ?? '#A62626'}2B, rgba(216,177,98,0.05) 48%, transparent 76%)`,
        }}
      />

      {/* Minimal Header — crisp opaque on mobile for 60fps scroll, translucent blur on desktop */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#0A1612]/95 sm:bg-[#0A1612]/85 sm:backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 sm:py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full transition-colors duration-300"
              style={{ backgroundColor: guestProfile?.accentHex ?? '#A62626' }}
            />
            <span className="truncate font-serif text-sm font-bold tracking-wide text-[#FAF4E8] sm:text-base">
              {EVENT_CONFIG.hostName}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setShowSpinWheelModal(true)}
              className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#D8E5DE] transition hover:border-[#D8B162]/50 hover:text-white md:inline-flex"
            >
              <Disc3 className="h-3.5 w-3.5 text-[#D8B162]" />
              <span>Vòng quay</span>
            </button>

            <button
              type="button"
              onClick={() =>
                document.getElementById('memory-wall')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="rounded-full border border-[#D8B162]/35 bg-[#D8B162]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#F5D692] transition hover:bg-[#D8B162]/20 sm:px-3 sm:text-xs"
            >
              Kỷ niệm
            </button>

            <button
              type="button"
              onClick={handleRandomize}
              className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#D8E5DE] transition hover:border-[#D8B162]/50 hover:text-white sm:inline-flex"
            >
              Gợi ý ngẫu nhiên
            </button>

            <button
              type="button"
              onClick={cycleSnow}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] p-2 text-xs font-medium text-[#D8E5DE] transition hover:border-white/25 hover:text-white sm:px-3 sm:py-1.5"
              title="Chế độ tuyết rơi"
              aria-label={`Tuyết rơi: ${snowLabel}`}
            >
              <Snowflake className="h-3.5 w-3.5 text-[#9FD5F5]" />
              <span className="hidden sm:inline">{snowLabel}</span>
            </button>

            <button
              type="button"
              onClick={toggleMusic}
              className={`inline-flex items-center gap-1.5 rounded-full border p-2 text-xs font-medium transition sm:px-3 sm:py-1.5 ${
                musicOn
                  ? 'border-[#D8B162]/60 bg-[#D8B162]/15 text-[#F6DA99]'
                  : 'border-white/10 bg-white/[0.04] text-[#D8E5DE] hover:border-white/25'
              }`}
              title="Bật/tắt nhạc hộp Giáng sinh"
              aria-label={musicOn ? 'Tắt nhạc Noel' : 'Bật nhạc Noel'}
            >
              {musicOn ? (
                <Music2 className="h-3.5 w-3.5 animate-pulse" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#8AA698]" />
              )}
              <span className="hidden sm:inline">{musicOn ? 'Đang phát' : 'Nhạc Noel'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                ticketPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              style={{ backgroundColor: guestProfile?.accentHex ?? '#A62626' }}
              className="rounded-full px-3 py-1.5 text-[11px] font-bold text-white shadow-sm lg:hidden"
            >
              Xem vé
            </button>
          </div>
        </div>
      </header>

      {/* Top delicate festive fairy lights right under sticky header */}
      <div className="relative z-10 -mb-5 sm:-mb-8">
        <FairyLightsBar />
      </div>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-8 pb-[calc(4.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-14 sm:pb-20">
        {/* Personalized Editorial Hero */}
        <section className="mx-auto max-w-2xl text-center">
          <ChristmasWreathCrest />
          <p className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#D8B162] uppercase sm:text-[11px] sm:tracking-[0.22em]">
            {guestProfile ? guestProfile.ticketClass : 'NHÓM KEKE · GIÁNG SINH 2026'}
          </p>
          <h1 className="mt-2.5 font-serif text-3xl leading-tight font-bold tracking-tight text-[#FAF4E8] sm:mt-3 sm:text-5xl">
            {passengerName.trim()
              ? `Chào ${passengerName.trim()}`
              : EVENT_CONFIG.heroHeadline}
          </h1>
          <p className="mt-3 text-xs leading-relaxed text-[#A8C0B4] sm:mt-3.5 sm:text-base">
            {guestProfile ? guestProfile.greeting : EVENT_CONFIG.heroSubheadline}
          </p>
          <p className="mt-2 font-mono text-[10.5px] tracking-wide text-[#D8B162]/85 sm:text-xs">
            {timeAtmosphere.getGreeting(guestProfile?.tabLabel ?? (passengerName.trim() || undefined))}
          </p>

          <div className="mt-6 flex flex-col items-center gap-4">
            <CountdownBoard />

            <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[#9BB4A7]">
              <span>Dress code:</span>
              {DRESS_CODE.map((item) => (
                <span key={item.name} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: item.hex,
                      border: `1px solid ${item.border ?? 'rgba(255,255,255,0.22)'}`,
                    }}
                  />
                  <span>{item.name}</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Main 2-Column Interactive Studio */}
        <section className="mt-9 grid grid-cols-1 items-start gap-8 sm:mt-12 lg:grid-cols-12 lg:gap-12">
          {/* LEFT: Clean Selectors */}
          <div className="min-w-0 w-full space-y-8 sm:space-y-10 lg:col-span-7">
            {/* 01. GUEST PICKER (Read-only selection from 6 balanced tabs, displays full name) */}
            <div>
              <div className="mb-3.5">
                <h2 className="font-serif text-xl font-bold text-[#FAF4E8]">
                  1. Bạn là ai?
                </h2>
                <p className="mt-0.5 text-xs text-[#8AA698]">
                  Chọn tên của bạn để mở màu vé & đặc quyền riêng trong Nhóm Keke
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {GUEST_PROFILES.map((profile) => {
                  const active = passengerName.trim() === profile.name;
                  const alreadySubmitted = crewList.find(
                    (m) => m.name.trim().toLowerCase() === profile.name.toLowerCase()
                  );
                  return (
                    <button
                      key={profile.slug}
                      type="button"
                      onClick={() => {
                        if (alreadySubmitted) {
                          handlePreviewCrewMember(alreadySubmitted);
                        } else {
                          hydratedLockedIdRef.current = null;
                          setPassengerName(profile.name);
                          setStatus('going');
                          setNote('');
                          setWishlist('');
                          setHasSwappedMandatory(false);
                          setMission(pickInitialMandatoryMission());
                          setBonusMission(
                            pickNormalMission(undefined, usedByOtherMembers.usedNormals)
                          );
                          setSecretMission('');
                          setIsConfirmed(false);
                        }
                      }}
                      className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition sm:min-h-0 sm:justify-start sm:px-4 ${
                        active
                          ? 'border-[#D8B162] bg-[#163427] text-[#FAF4E8]'
                          : 'border-white/10 bg-white/[0.03] text-[#AFC6BA] hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: profile.accentHex }}
                      />
                      <span className="truncate">{profile.tabLabel}</span>
                      {alreadySubmitted && (
                        <Check className="h-3 w-3 shrink-0 text-emerald-300" />
                      )}
                    </button>
                  );
                })}
              </div>

              {guestProfile ? (
                <div className="mt-3.5 space-y-2 rounded-xl border border-[#D8B162]/30 bg-[#D8B162]/[0.06] px-4 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold tracking-wider text-[#95B0A2] uppercase">
                      Hành khách
                    </span>
                    <span className="font-mono text-[10px] font-semibold text-[#D8B162]">
                      {guestProfile.ticketClass}
                    </span>
                  </div>
                  <p className="text-base font-bold text-[#FAF4E8]">{guestProfile.name}</p>
                  <p className="border-t border-white/10 pt-2 text-xs leading-relaxed text-[#E9DFC9]">
                    <span className="font-mono text-[10px] font-semibold tracking-wider text-[#D8B162] uppercase">
                      Đặc quyền riêng —{' '}
                    </span>
                    <span>{guestProfile.vipPerk}</span>
                  </p>
                </div>
              ) : (
                <p className="mt-3 rounded-xl border border-dashed border-white/12 bg-white/[0.02] px-4 py-3 text-xs text-[#8AA698]">
                  Chọn 1 trong các tên phía trên để hiển thị đầy đủ tên và đặc quyền riêng của bạn.
                </p>
              )}
            </div>

            {/* Compact collapse bar for already-locked members so the page stays short & clean */}
            {isVoteLocked && existingMemberSubmission && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8B162]/35 bg-[#12281E] px-4 py-3.5">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#D8B162] uppercase">
                    ĐÃ CHỐT &amp; KHÓA PHIẾU · LƯỢT #{existingMemberSubmission.submissionOrder ?? 1}
                  </p>
                  <p className="mt-0.5 text-xs text-[#C7DBD0]">
                    Tấm vé của bạn đã hoàn tất — xem hoặc tải ảnh PNG ngay ở khung vé.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLockedFormExpanded((v) => !v)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-[#FAF4E8] transition hover:border-[#D8B162]/50 hover:text-[#F5D692]"
                >
                  <span>{isLockedFormExpanded ? 'Thu gọn' : 'Xem lại lựa chọn'}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      isLockedFormExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            )}

            {(!isVoteLocked || isLockedFormExpanded) && (
              <div className="space-y-8 sm:space-y-10">
            {/* 02. DATE & CUSTOM TIME */}
            <div>
              <div className="mb-3.5 flex items-baseline justify-between">
                <h2 className="font-serif text-xl font-bold text-[#FAF4E8]">
                  2. Chọn ngày & khung giờ
                </h2>
                <span className="font-mono text-[11px] text-[#8AA698]">CHỌN 1 NGÀY</span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                {TIME_OPTIONS.map((item, idx) => {
                  const active = selectedTimeId === item.id;
                  const spanFullOnOddLast =
                    TIME_OPTIONS.length % 2 === 1 && idx === TIME_OPTIONS.length - 1;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectDate(item.id)}
                      className={`rounded-2xl border p-3 text-left transition sm:p-4 ${
                        spanFullOnOddLast ? 'col-span-2' : ''
                      } ${
                        active
                          ? 'border-[#D8B162] bg-[#142D22] shadow-lg shadow-black/25'
                          : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-sm font-bold text-[#FAF4E8] sm:text-base">
                          {item.shortDate}
                        </span>
                        <span className="text-[10px] text-[#8AA698] sm:text-[11px]">
                          {item.dayOfWeek}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11.5px] leading-snug font-medium text-[#D5E3DC] sm:mt-2 sm:text-xs">
                        {item.title}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Custom Time Picker Row */}
              <div className="mt-3 flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.025] px-3.5 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-4">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="text-xs text-[#95B0A2]">Khung giờ:</span>
                  {QUICK_TIME_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      disabled={isVoteLocked}
                      onClick={() => {
                        if (isVoteLocked) return;
                        setCustomTime(preset);
                        setIsConfirmed(false);
                      }}
                      className={`min-h-[34px] rounded-lg border px-2.5 py-1 font-mono text-xs transition disabled:cursor-not-allowed disabled:opacity-55 ${
                        customTime === preset
                          ? 'border-[#D8B162] bg-[#D8B162]/20 font-bold text-[#FAF4E8]'
                          : 'border-white/10 text-[#A7BFB3] hover:border-white/25'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <label className="flex items-center justify-between gap-2 text-xs text-[#95B0A2] sm:justify-start">
                  <span>Tự chọn giờ:</span>
                  <input
                    type="time"
                    value={customTime}
                    disabled={isVoteLocked}
                    onChange={(e) => {
                      if (isVoteLocked) return;
                      setCustomTime(e.target.value);
                      setIsConfirmed(false);
                    }}
                    className="min-h-[36px] rounded-lg border border-white/15 bg-[#0E2119] px-2.5 py-1 font-mono text-[16px] font-semibold text-[#FAF4E8] outline-none focus:border-[#D8B162] disabled:cursor-not-allowed disabled:opacity-55 sm:text-xs"
                  />
                </label>
              </div>
            </div>

            {/* 03. MULTI-SELECT LOCATIONS (Looping Horizontal Column Carousel) */}
            <div>
              <div className="mb-3.5 flex items-baseline justify-between gap-2">
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#FAF4E8]">
                    3. Ghép địa điểm đi chơi
                  </h2>
                  <p className="mt-0.5 text-xs text-[#8AA698]">
                    Chọn nhiều điểm theo thứ tự muốn đi — lướt ngang để xem thêm
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-[#D8B162]">
                  {selectedLocationIds.length} CHẶNG
                </span>
              </div>

              <LocationCarousel
                locations={LOCATION_OPTIONS}
                selectedLocationIds={selectedLocationIds}
                onToggleLocation={toggleLocation}
                onOpenMap={setActiveMapLocation}
              />

              {/* Custom member venue suggestions — uses the exact same 3x1 LocationCarousel for 100% visual consistency */}
              {customLocations.length > 0 && (
                <div className="mt-5 space-y-2.5">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#9BB4A7] uppercase">
                    GỢI Ý THÊM TỪ THÀNH VIÊN · BẤM ĐỂ CHỌN VOTE ({customLocations.length})
                  </p>
                  <LocationCarousel
                    locations={customLocations}
                    selectedLocationIds={selectedLocationIds}
                    onToggleLocation={toggleLocation}
                    onOpenMap={setActiveMapLocation}
                    showCategoryBadge
                  />
                </div>
              )}

              {/* Member Custom Venue Suggestion Drawer (also listed in its own section on Results popup) */}
              <div className="mt-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowSuggestForm((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-[#D6E6DD] transition hover:border-[#D8B162]/55 hover:text-[#FAF4E8]"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#D8B162]" />
                    <span>
                      {showSuggestForm
                        ? 'Đóng khung gợi ý'
                        : 'Tự gợi ý thêm quán ăn / cà phê / vui chơi'}
                    </span>
                  </button>

                  {venueSuggestions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => openSummaryModal('standard')}
                      className="text-[11px] font-medium text-[#D8B162] underline-offset-4 hover:underline"
                    >
                      Đã có {venueSuggestions.length} gợi ý ở bảng kết quả
                    </button>
                  )}
                </div>

                <AnimatePresence initial={false}>
                  {showSuggestForm && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-2.5 space-y-3 rounded-2xl border border-[#D8B162]/30 bg-[#10241B] p-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {LOCATION_CATEGORY_ORDER.map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setSuggestCategory(cat)}
                              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                                suggestCategory === cat
                                  ? 'border-[#D8B162] bg-[#183829] text-[#FAF4E8]'
                                  : 'border-white/10 bg-white/[0.03] text-[#9BB4A7] hover:border-white/25'
                              }`}
                            >
                              {LOCATION_CATEGORY_META[cat].label}
                            </button>
                          ))}
                        </div>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <input
                            type="text"
                            maxLength={90}
                            value={suggestName}
                            onChange={(e) => setSuggestName(e.target.value)}
                            placeholder="Tên quán / địa điểm gợi ý..."
                            className="w-full rounded-xl border border-white/12 bg-[#0A1612]/60 px-3.5 py-2.5 text-[16px] text-[#FAF4E8] placeholder-[#738F81] outline-none focus:border-[#D8B162] sm:text-xs"
                          />
                          <input
                            type="text"
                            maxLength={140}
                            value={suggestAddress}
                            onChange={(e) => setSuggestAddress(e.target.value)}
                            placeholder="Địa chỉ (tùy chọn)..."
                            className="w-full rounded-xl border border-white/12 bg-[#0A1612]/60 px-3.5 py-2.5 text-[16px] text-[#FAF4E8] placeholder-[#738F81] outline-none focus:border-[#D8B162] sm:text-xs"
                          />
                        </div>

                        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                          <input
                            type="url"
                            maxLength={320}
                            value={suggestLink}
                            onChange={(e) => setSuggestLink(e.target.value)}
                            placeholder="Link Google Maps hoặc TikTok (tùy chọn)..."
                            className="w-full flex-1 rounded-xl border border-white/12 bg-[#0A1612]/60 px-3.5 py-2.5 text-[16px] text-[#FAF4E8] placeholder-[#738F81] outline-none focus:border-[#D8B162] sm:text-xs"
                          />
                          <button
                            type="button"
                            disabled={isSavingSuggestion}
                            onClick={() => void handleAddSuggestion()}
                            className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-xl bg-[#D8B162] px-4 py-2 text-xs font-bold text-[#0A1612] transition hover:bg-[#E7C378] disabled:opacity-60"
                          >
                            {isSavingSuggestion ? 'Đang lưu...' : 'Gửi gợi ý'}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* 04. ACTIVITIES — Clean, Uniform 2/3-Column Grid */}
            <div>
              <div className="mb-3.5 flex items-baseline justify-between">
                <h2 className="font-serif text-xl font-bold text-[#FAF4E8]">
                  4. Hoạt động muốn chơi
                </h2>
                <span className="font-mono text-[11px] text-[#D8B162]">
                  {selectedActivityIds.length} ĐÃ CHỌN
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ACTIVITY_OPTIONS.map((act) => {
                  const active = act.locked || selectedActivityIds.includes(act.id);
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => toggleActivity(act.id)}
                      aria-pressed={active}
                      className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs leading-snug font-medium transition ${
                        active
                          ? 'border-[#D8B162] bg-[#142D22] text-[#FAF4E8] shadow-sm shadow-black/20'
                          : 'border-white/[0.08] bg-white/[0.02] text-[#AFC6BA] hover:border-white/20 hover:bg-white/[0.04] hover:text-white'
                      }`}
                    >
                      <span className="line-clamp-2">{act.name}</span>
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                          active
                            ? 'border-[#D8B162] bg-[#D8B162] text-[#0A1612]'
                            : 'border-white/20'
                        }`}
                      >
                        {active && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selectable custom activities (keeps original 4x3 grid untouched) */}
              {customActivities.length > 0 && (
                <div className="mt-3 space-y-2">
                  <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#9BB4A7] uppercase">
                    HOẠT ĐỘNG THÀNH VIÊN TỰ GỢI Ý ({customActivities.length})
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {customActivities.map((act) => {
                      const active = selectedActivityIds.includes(act.id);
                      return (
                        <button
                          key={act.id}
                          type="button"
                          onClick={() => toggleActivity(act.id)}
                          aria-pressed={active}
                          className={`flex min-h-[46px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs leading-snug font-medium transition ${
                            active
                              ? 'border-[#D8B162] bg-[#142D22] text-[#FAF4E8] shadow-sm shadow-black/20'
                              : 'border-white/[0.08] bg-white/[0.02] text-[#AFC6BA] hover:border-white/20 hover:bg-white/[0.04] hover:text-white'
                          }`}
                        >
                          <span className="line-clamp-2">{act.name}</span>
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                              active
                                ? 'border-[#D8B162] bg-[#D8B162] text-[#0A1612]'
                                : 'border-white/20'
                            }`}
                          >
                            {active && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Suggest Activity Drawer */}
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => setShowSuggestActForm((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-[#D6E6DD] transition hover:border-[#D8B162]/55 hover:text-[#FAF4E8]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#D8B162]" />
                  <span>
                    {showSuggestActForm ? 'Đóng khung gợi ý' : 'Tự gợi ý thêm hoạt động'}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {showSuggestActForm && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-2.5 flex flex-col gap-2.5 rounded-2xl border border-[#D8B162]/30 bg-[#10241B] p-4 sm:flex-row sm:items-center">
                        <input
                          type="text"
                          maxLength={70}
                          value={suggestActName}
                          onChange={(e) => setSuggestActName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              void handleAddActivitySuggestion();
                            }
                          }}
                          placeholder="Ví dụ: Đi tô tượng, Đánh cầu lông, Chơi Uno..."
                          className="w-full flex-1 rounded-xl border border-white/12 bg-[#0A1612]/60 px-3.5 py-2.5 text-[16px] text-[#FAF4E8] placeholder-[#738F81] outline-none focus:border-[#D8B162] sm:text-xs"
                        />
                        <button
                          type="button"
                          disabled={isSavingActSuggestion}
                          onClick={() => void handleAddActivitySuggestion()}
                          className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-xl bg-[#D8B162] px-4 py-2 text-xs font-bold text-[#0A1612] transition hover:bg-[#E7C378] disabled:opacity-60"
                        >
                          {isSavingActSuggestion ? 'Đang lưu...' : 'Gửi gợi ý'}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* 05. FINAL CHECK-IN, ONLINE OPTION & GROUP + PERSONAL MISSIONS */}
            <form
              onSubmit={handleConfirmTicket}
              className="space-y-4 border-t border-white/10 pt-8"
            >
              <h2 className="font-serif text-xl font-bold text-[#FAF4E8]">
                5. Chốt kèo & đóng dấu vé
              </h2>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {(
                  [
                    { id: 'going', label: 'Chắc chắn đi' },
                    { id: 'online', label: 'Tham gia online' },
                    { id: 'maybe', label: '90% sẽ đi' },
                    { id: 'declined', label: 'Tiếc quá bận rồi' },
                  ] as Array<{ id: RsvpStatus; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isVoteLocked}
                    onClick={() => {
                      if (isVoteLocked) return;
                      setStatus(opt.id);
                      if (opt.id === 'online' || opt.id === 'declined') {
                        setSelectedActivityIds((prev) =>
                          prev.filter((id) => id !== 'secret-santa')
                        );
                      }
                      setIsConfirmed(false);
                    }}
                    className={`min-h-[40px] rounded-full border px-3.5 py-2 text-center text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-55 sm:min-h-0 sm:px-4 ${
                      status === opt.id
                        ? 'border-[#D8B162] bg-[#163427] text-[#FAF4E8]'
                        : 'border-white/10 bg-white/[0.03] text-[#9CB5A8] hover:border-white/25'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  maxLength={140}
                  value={wishlist}
                  disabled={isVoteLocked}
                  onChange={(e) => {
                    if (isVoteLocked) return;
                    setWishlist(e.target.value);
                    setIsConfirmed(false);
                  }}
                  placeholder="Wishlist Giáng sinh: điều bạn mong muốn / gợi ý quà (tùy chọn)..."
                  className="w-full rounded-xl border border-white/12 bg-white/[0.03] px-4 py-3 text-[16px] text-white placeholder-[#738F81] outline-none transition focus:border-[#D8B162] disabled:cursor-not-allowed disabled:opacity-55 sm:text-sm"
                />

                <input
                  type="text"
                  maxLength={90}
                  value={note}
                  disabled={isVoteLocked}
                  onChange={(e) => {
                    if (isVoteLocked) return;
                    setNote(e.target.value);
                    setIsConfirmed(false);
                  }}
                  placeholder="Lời nhắn gửi Nhóm Keke (tùy chọn)..."
                  className="w-full rounded-xl border border-white/12 bg-white/[0.03] px-4 py-3 text-[16px] text-white placeholder-[#738F81] outline-none transition focus:border-[#D8B162] disabled:cursor-not-allowed disabled:opacity-55 sm:text-sm"
                />
              </div>

              {/* Mandatory #1, Personal #2, Secret #3 (unlocks on confirm) & Group Mission */}
              <div className="space-y-2.5">
                {/* #1 Personal Challenge (silently rotates among the 3 special questions) */}
                {(() => {
                  const diff1 = getMissionDifficulty(mission);
                  return (
                    <div className="flex flex-col items-start justify-between gap-2.5 rounded-xl border border-[#D8B162]/30 bg-[#D8B162]/[0.05] px-4 py-3 sm:flex-row sm:items-center sm:gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#D8B162] uppercase">
                            {isRollingMandatory
                              ? 'Đang đổi thử thách...'
                              : 'Thử thách cá nhân #1'}
                          </p>
                          <span className="rounded bg-[#D8B162]/15 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[#F6DA99]">
                            {diff1.label}
                          </span>
                        </div>
                        <p
                          className={`mt-1 text-xs leading-relaxed font-medium transition-opacity duration-150 ${
                            isRollingMandatory ? 'text-[#D8B162]/80 opacity-65' : 'text-[#FAF4E8]'
                          }`}
                        >
                          {isRollingMandatory && rollingMandatoryText
                            ? rollingMandatoryText
                            : mission}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleSwapMandatoryMission}
                        disabled={isRollingMandatory || isVoteLocked}
                        className="min-h-[34px] shrink-0 self-end rounded-lg border border-[#D8B162]/40 bg-[#D8B162]/15 px-3 py-1.5 text-xs font-semibold text-[#F6DA99] transition hover:bg-[#D8B162]/25 disabled:cursor-not-allowed disabled:opacity-45 sm:self-center"
                      >
                        {isVoteLocked
                          ? 'Đã khóa'
                          : isRollingMandatory
                            ? 'Đang bốc...'
                            : 'Đổi thử thách'}
                      </button>
                    </div>
                  );
                })()}

                {/* #2 Normal Personal Challenge */}
                {(() => {
                  const diff2 = getMissionDifficulty(bonusMission);
                  return (
                    <div className="flex flex-col items-start justify-between gap-2.5 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 sm:flex-row sm:items-center sm:gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#C2D8CC] uppercase">
                            {isRollingNormal ? 'Đang đổi thử thách...' : 'Thử thách cá nhân #2'}
                          </p>
                          <span className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[#D6E6DD]">
                            {diff2.label}
                          </span>
                        </div>
                        <p
                          className={`mt-1 text-xs leading-relaxed font-medium transition-opacity duration-150 ${
                            isRollingNormal ? 'text-[#C2D8CC]/75 opacity-65' : 'text-[#E5EFEA]'
                          }`}
                        >
                          {isRollingNormal && rollingNormalText ? rollingNormalText : bonusMission}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleSwapNormalMission}
                        disabled={isRollingNormal || isVoteLocked}
                        className="min-h-[34px] shrink-0 self-end rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-[#D8E8E0] transition hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-45 sm:self-center"
                      >
                        {isVoteLocked
                          ? 'Đã khóa'
                          : isRollingNormal
                            ? 'Đang bốc...'
                            : 'Đổi thử thách'}
                      </button>
                    </div>
                  );
                })()}

                {/* #3 Secret Challenge — ONLY revealed when confirmed! */}
                {(() => {
                  const secretUnlocked = isConfirmed && Boolean(secretMission);
                  const diff3 = secretUnlocked ? getMissionDifficulty(secretMission) : null;
                  return (
                    <div className="rounded-xl border border-dashed border-[#D8B162]/35 bg-white/[0.02] px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#F2A7A3] uppercase">
                          {secretUnlocked
                            ? 'Thử thách bí mật #3 · Đã mở khóa!'
                            : 'Thử thách bí mật #3 · Chưa mở khóa'}
                        </p>
                        {diff3 && (
                          <span className="rounded bg-rose-400/15 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[#F5BDB9]">
                            {diff3.label}
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-1 text-xs leading-relaxed ${
                          secretUnlocked ? 'font-semibold text-[#FAF4E8]' : 'italic text-[#8AA698]'
                        }`}
                      >
                        {secretUnlocked
                          ? secretMission
                          : 'Chỉ xuất hiện bất ngờ ngay khi bạn bấm “Đóng Dấu & Chốt Kèo” bên dưới!'}
                      </p>
                    </div>
                  );
                })()}

                {/* Group Challenge */}
                <div className="flex flex-col items-start justify-between gap-2.5 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 sm:flex-row sm:items-center sm:gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#8BD3B2] uppercase">
                      {isRollingGroup
                        ? 'Đang bốc thử thách nhóm...'
                        : 'Thử thách cho cả Nhóm Keke'}
                    </p>
                    <p
                      className={`mt-1 text-xs leading-relaxed font-medium transition-opacity duration-150 ${
                        isRollingGroup ? 'text-[#8BD3B2]/80 opacity-65' : 'text-[#E5EFEA]'
                      }`}
                    >
                      {isRollingGroup && rollingGroupText ? rollingGroupText : groupMission}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDrawGroupMission}
                    disabled={isRollingGroup || isVoteLocked}
                    className="min-h-[34px] shrink-0 self-end rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-[#D8E8E0] transition hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-45 sm:self-center"
                  >
                    {isVoteLocked
                      ? 'Đã khóa'
                      : isRollingGroup
                        ? 'Đang bốc...'
                        : 'Đổi thử thách nhóm'}
                  </button>
                </div>
              </div>

              {isVoteLocked && existingMemberSubmission && (
                <p className="rounded-xl border border-[#D8B162]/30 bg-[#D8B162]/[0.07] px-4 py-2.5 text-xs leading-relaxed text-[#E9DFC9]">
                  Phiếu của <strong className="text-[#FAF4E8]">{existingMemberSubmission.name}</strong>{' '}
                  đã được ghi nhận (Lượt #{existingMemberSubmission.submissionOrder ?? 1}) và khóa cố
                  định theo quy tắc Ultimate Vote.
                </p>
              )}

              <button
                type="submit"
                disabled={isSaving || isVoteLocked}
                style={{ backgroundColor: guestProfile?.accentHex ?? '#A62626' }}
                className="w-full rounded-xl px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-black/40 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto"
              >
                {isSaving
                  ? 'Đang lưu vé...'
                  : isVoteLocked
                    ? 'Đã Chốt & Khóa Phiếu'
                    : 'Đóng Dấu & Chốt Kèo'}
              </button>
            </form>
              </div>
            )}
          </div>

          {/* RIGHT: Sticky Live Boarding Pass */}
          <div
            id="ticket-panel"
            ref={ticketPanelRef}
            className="min-w-0 w-full scroll-mt-20 lg:sticky lg:top-24 lg:col-span-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#D8B162] uppercase">
                LIVE BOARDING PASS
              </span>
              <span className="text-xs text-[#8AA698]">Tự cập nhật khi chọn</span>
            </div>

            <TicketTiltFrame>
              <BoardingPassCard
                ref={ticketRef}
                passengerName={passengerName}
                guestProfile={guestProfile}
                selectedTime={selectedTime}
                customTime={customTime}
                selectedLocations={selectedLocations}
                selectedActivityIds={selectedActivityIds}
                allActivities={allActivities}
                status={status}
                wishlist={wishlist}
                note={note}
                mission={mission}
                bonusMission={bonusMission}
                secretMission={secretMission}
                groupMission={groupMission}
                isConfirmed={isConfirmed}
                bookingCode={bookingCode}
              />
            </TicketTiltFrame>

            {/* Export Actions — spacious touch layout on mobile */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={handleDownloadTicket}
                disabled={isDownloading}
                className="col-span-2 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D8B162]/40 bg-[#D8B162]/15 px-3 py-2.5 text-xs font-semibold text-[#F6DA99] transition hover:bg-[#D8B162]/25 disabled:opacity-60 sm:col-span-1 sm:min-h-0"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isDownloading ? 'Đang tải...' : 'Tải ảnh PNG'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-3 py-2.5 text-xs font-semibold text-[#FAF4E8] transition hover:bg-white/10 sm:min-h-0"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy gửi nhóm</span>
              </button>

              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.05] px-3 py-2.5 text-xs font-semibold text-[#FAF4E8] transition hover:bg-white/10 sm:min-h-0"
              >
                <Link2 className="h-3.5 w-3.5" />
                <span>Copy link</span>
              </button>
            </div>
          </div>
        </section>

        <SectionDivider />

        {/* SHARED CREW CHECK-IN BOARD */}
        <section id="checkin-board" className="scroll-mt-20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#D8B162] uppercase">
                  BẢNG CHỐT KÈO NHÓM KEKE
                </span>
                {isAdmin && (
                  <span className="rounded-full bg-[#D8B162]/20 px-2 py-0.5 font-mono text-[9.5px] font-bold text-[#F5D692]">
                    ADMIN
                  </span>
                )}
              </div>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#FAF4E8]">
                Thành Viên Đã Check-in ({crewList.length}/6)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSpinWheelModal(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B162]/40 bg-[#D8B162]/12 px-3.5 py-1.5 text-xs font-semibold text-[#F5D692] transition hover:bg-[#D8B162]/22"
              >
                <Disc3 className="h-3.5 w-3.5" />
                <span>Vòng quay</span>
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => void handleDownloadBackTicket()}
                  disabled={isBatchDownloading}
                  title="Tải file mặt sau chung 9:20 (1620×3600px) khớp 1:1 với mặt trước để in 2 mặt"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B162]/35 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold text-[#E8D5A7] transition hover:border-[#D8B162]/60 hover:text-[#F5D692] disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Tải mặt sau</span>
                </button>
              )}
              {isAdmin && crewList.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => void handleBatchDownloadPrintTickets()}
                    disabled={isBatchDownloading}
                    title="Tải trọn bộ vé chuẩn in 9:20 (1620×3600px) + mặt sau chung"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D8B162]/45 bg-[#D8B162]/15 px-3.5 py-1.5 text-xs font-semibold text-[#F5D692] transition hover:bg-[#D8B162]/25 disabled:opacity-60"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>
                      {isBatchDownloading
                        ? `Đang xuất ${batchProgress}...`
                        : `Tải bộ vé in (${crewList.length})`}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleClearAllCrew()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#C5A4A4] transition hover:border-rose-400/40 hover:text-rose-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Xóa tất cả</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  void fetchCrewList(false);
                  void fetchSuggestions();
                }}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#C5D8CE] transition hover:border-white/25 hover:text-white disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Làm mới</span>
              </button>
            </div>
          </div>

          {/* 6-Carriage Glowing Christmas Express Train Progress */}
          <TrainProgressTrack crewList={crewList} />

          {/* FULL CREW 6/6 Celebration Banner */}
          {crewList.length >= 6 && (
            <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border border-[#D8B162]/60 bg-gradient-to-r from-[#223926] via-[#1B3325] to-[#2B1F19] p-5 shadow-xl sm:flex-row sm:items-center">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-[#F5D692] uppercase">
                  FULL CREW 6/6 · SẴN SÀNG KHỞI HÀNH
                </p>
                <h3 className="mt-1 font-serif text-xl font-bold text-[#FAF4E8]">
                  Cả 6 thành viên Nhóm Keke đã lên tàu đầy đủ!
                </h3>
                {groupSummary.activeVoters > 0 && (
                  <p className="mt-1.5 text-xs leading-relaxed text-[#D8E5DE]">
                    Lịch trình dẫn đầu:{' '}
                    <strong className="text-[#F5D692]">
                      {groupSummary.topTime?.item.shortDate}
                    </strong>
                    {groupSummary.topLocations.length > 0 && (
                      <>
                        {' · '}
                        <strong className="text-[#FAF4E8]">
                          {groupSummary.topLocations
                            .slice(0, 2)
                            .map((l) => l.item.name)
                            .join(' → ')}
                        </strong>
                      </>
                    )}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openSummaryModal('ultimate')}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#D8B162]/65 bg-[#D8B162]/20 px-4 py-2.5 text-xs font-bold text-[#F5D692] transition hover:bg-[#D8B162]/30"
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  <span>Mở Ultimate Vote</span>
                </button>
                <button
                  type="button"
                  onClick={() => openSummaryModal('standard')}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-[#FAF4E8] transition hover:bg-white/12"
                >
                  <span>Kết quả</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowSecretSantaModal(true)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-[#FAF4E8] transition hover:border-[#D8B162]/50 hover:text-[#F5D692]"
                >
                  <Gift className="h-3.5 w-3.5 text-[#D8B162]" />
                  <span>Secret Santa</span>
                </button>
                <button
                  type="button"
                  onClick={fireFullCrewFireworks}
                  className="shrink-0 rounded-xl bg-[#D8B162] px-4 py-2.5 text-xs font-bold text-[#0A1612] shadow-md transition hover:bg-[#E7C378] active:scale-95"
                >
                  Bắn pháo hoa
                </button>
              </div>
            </div>
          )}

          {(groupSummary.activeVoters > 0 || venueSuggestions.length > 0) && crewList.length < 6 && (
            <button
              type="button"
              onClick={() => openSummaryModal('standard')}
              className="mt-4 flex w-full flex-col justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.03] px-4 py-3.5 text-left transition hover:border-[#D8B162]/55 hover:bg-white/[0.05] sm:flex-row sm:items-center sm:px-5"
            >
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                <span className="text-[#9CB5A8]">
                  Ngày dẫn đầu:{' '}
                  <strong className="text-[#FAF4E8]">
                    {groupSummary.topTime?.item.shortDate ?? '—'}
                  </strong>
                </span>
                {groupSummary.topLocations.length > 0 && (
                  <span className="text-[#9CB5A8]">
                    Top điểm đến:{' '}
                    <strong className="text-[#FAF4E8]">
                      {groupSummary.topLocations
                        .slice(0, 2)
                        .map((l) => l.item.name)
                        .join(' + ')}
                    </strong>
                  </span>
                )}
                <span className="text-[#9CB5A8]">
                  Đi trực tiếp:{' '}
                  <strong className="text-emerald-300">{groupSummary.goingCount}</strong>
                </span>
                {groupSummary.onlineCount > 0 && (
                  <span className="text-[#9CB5A8]">
                    Online:{' '}
                    <strong className="text-sky-300">{groupSummary.onlineCount}</strong>
                  </span>
                )}
              </div>

              <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-[#D8B162]/40 bg-[#D8B162]/12 px-3 py-1.5 text-xs font-semibold text-[#F5D692] sm:self-center">
                <BarChart3 className="h-3.5 w-3.5" />
                <span>Xem bảng tổng kết</span>
              </span>
            </button>
          )}

          {crewList.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-white/12 bg-white/[0.02] px-6 py-10 text-center">
              <p className="text-sm font-medium text-[#C2D4CA]">
                Chưa có ai check-in — hãy là người đầu tiên của Nhóm Keke đóng dấu vé nhé.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {crewList.map((member) => {
                const profile = resolveGuestProfile(member.name);
                const time = TIME_OPTIONS.find((t) => t.id === member.timeId);
                const locsCount = (member.locationIds || []).length;
                const actsCount = (member.activityIds || []).length;

                return (
                  <div
                    key={member.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveCrewDetail(member)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveCrewDetail(member);
                      }
                    }}
                    className="group min-w-0 cursor-pointer rounded-2xl border border-white/[0.09] bg-white/[0.025] p-4 text-left transition hover:border-[#D8B162]/50 hover:bg-white/[0.05]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: profile?.accentHex ?? '#D8B162' }}
                        />
                        <p className="truncate text-sm font-bold text-[#FAF4E8]">
                          {profile?.tabLabel ?? member.name}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            member.status === 'going'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : member.status === 'online'
                                ? 'bg-sky-500/15 text-sky-300'
                                : member.status === 'maybe'
                                  ? 'bg-amber-500/15 text-amber-300'
                                  : 'bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {member.status === 'going'
                            ? 'Đi chắc'
                            : member.status === 'online'
                              ? 'Online'
                              : member.status === 'maybe'
                                ? '90% đi'
                                : 'Bận rồi'}
                        </span>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleDeleteCrewMember(member);
                            }}
                            title={`Xóa kết quả của ${member.name}`}
                            className="rounded-md p-1 text-[#7A9688] transition hover:bg-rose-500/15 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="mt-2 font-mono text-[11px] text-[#9EB6A9]">
                      {member.submissionOrder ? `Lượt #${member.submissionOrder} · ` : ''}
                      {time?.shortDate} · {member.customTime || time?.defaultTime}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2.5 text-[11px]">
                      <span className="truncate text-[#8AA698]">
                        {locsCount > 0 ? `${locsCount} điểm đến` : 'Điểm đến linh hoạt'}
                        {actsCount > 0 ? ` · ${actsCount} hoạt động` : ''}
                      </span>
                      <span className="shrink-0 font-mono text-[10.5px] font-semibold text-[#D8B162] transition group-hover:translate-x-0.5">
                        Xem chi tiết →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <SectionDivider />

        {/* INTERACTIVE CHRISTMAS PINE TREE WITH 6 MEMBER ORNAMENTS */}
        <InteractivePineTree crewList={crewList} />

        <SectionDivider />

        {/* DEDICATED WISHLIST & PERSONAL NOTES BOARD (Freeform + Ticket Notes, 3x2 + Expand) */}
        <WishlistNotesWall
          crewList={crewList}
          selectedGuestName={passengerName}
          onOpenSecretSanta={() => setShowSecretSantaModal(true)}
          onNotify={showToast}
        />

        <SectionDivider />

        {/* SHARED POST-TRIP PHOTO & NOTE MEMORY WALL */}
        <MemoryWallSection
          selectedGuestName={passengerName}
          initialFilterMember={initialMemoryMember}
          onNotify={showToast}
        />

        <FooterWinterScene />

        <footer className="mt-4 border-t border-white/[0.07] pt-6 pb-20 text-center text-xs text-[#6E8A7C] lg:pb-0">
          XMAS EXPRESS 2026 · {EVENT_CONFIG.hostName}
        </footer>
      </main>

      {/* Fixed mobile-only bottom navigation bar (hidden on desktop) */}
      <QuickNavDock
        hidden={showEnvelope || anyModalOpen}
        onOpenSpinWheel={() => setShowSpinWheelModal(true)}
      />

      {/* Minimal Toast (positioned cleanly above fixed mobile bottom nav) */}
      {toast && (
        <div className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 text-center lg:bottom-5">
          <div className="inline-block rounded-2xl border border-[#D8B162]/40 bg-[#12291F]/95 px-4 py-2.5 text-xs leading-snug font-medium text-[#FAF4E8] shadow-xl backdrop-blur-md">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
