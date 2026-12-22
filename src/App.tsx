import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ClipboardList,
  FileDown,
  MessageCircle,
  MessageSquareText,
  Play,
  Presentation,
  Scale,
} from "lucide-react";
import { parseDeckQueryParams } from "./deckEconomics";
import {
  appendFaqMenuState,
  applyOperationProfileState,
  applySceneBeatState,
  applyTlachitoFreeTextState,
  approvePlumberVisitState,
  buildCobrarInteractiveBeats,
  buildPlayableMoveBeats,
  buildUserOperationSummaryBeat,
  buildVideoSyncedBeats,
  CASE_STUDY_PROPERTY,
  CASE_STUDY_RENT,
  type CobrarInteractiveKey,
  consumePlayableButtonsState,
  createInitialImmersiveState,
  createOutgoingUserMessage,
  type EvidenceKind,
  getInitialChapterSlide,
  getOperationChapters,
  type ImmersiveState,
  LIVE_OBJECTIONS,
  type OperationFocus,
  type OperationProfileInput,
  type PitchSlideIndex,
  type PlayableStage,
  updateScenarioState,
  type VideoId,
} from "./immersiveEngine";
import { PlayableConsole } from "./components/PlayableConsole";
import { WhatsAppPhone } from "./components/WhatsAppPhone";
import { EvidenceModal } from "./components/EvidenceModal";
import { VideoTheaterModal } from "./components/VideoTheaterModal";
import { BookingModal } from "./components/BookingModal";
import { ExecutiveSummaryModal } from "./components/ExecutiveSummaryModal";
import { ComparisonModal } from "./components/ComparisonModal";
import { OperationIntakeView } from "./components/OperationIntakeView";
import { DemoIntroCover } from "./components/DemoIntroCover";

const SLIDE_STAGE_AURA: Record<PitchSlideIndex, string> = {
  0: "radial-gradient(62% 58% at 24% 38%, rgba(31,58,95,0.075), rgba(245,244,240,0) 74%)",
  1: "radial-gradient(62% 58% at 26% 42%, rgba(0,128,105,0.085), rgba(245,244,240,0) 74%)",
  2: "radial-gradient(64% 60% at 28% 40%, rgba(0,128,105,0.11), rgba(245,244,240,0) 76%)",
  3: "radial-gradient(62% 58% at 26% 44%, rgba(22,163,74,0.09), rgba(245,244,240,0) 74%)",
  4: "radial-gradient(60% 56% at 24% 46%, rgba(180,83,9,0.075), rgba(245,244,240,0) 74%)",
  5: "radial-gradient(64% 58% at 28% 40%, rgba(31,58,95,0.095), rgba(245,244,240,0) 75%)",
  6: "radial-gradient(66% 60% at 28% 38%, rgba(0,128,105,0.105), rgba(245,244,240,0) 76%)",
};

function nowClock(): string {
  return new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function buildCaseStudyInitialState(base: ImmersiveState, time: string): ImmersiveState {
  return {
    ...base,
    islandStatus: `Caso real · ${CASE_STUDY_PROPERTY}`,
    messageSeq: 2,
    messages: [
      {
        id: "msg-1",
        side: "divider",
        time,
        text: "CASO REAL EN VIVO · ÁMSTERDAM 73 · $24,500/MES",
      },
      {
        id: "msg-2",
        side: "in",
        time,
        text: "¡Hola! Soy Tlachito 👋\nAquí ves en vivo los mensajes de Ámsterdam 73 ($24,500/mes) conforme avanzas. También puedes escribirme cualquier duda.",
        secondaryAction: {
          label: "¿Tienes dudas? · Preguntas",
          kind: "open_faq_menu",
        },
      },
    ],
  };
}

export default function App() {
  const [state, setState] = useState<ImmersiveState>(() => {
    const q = typeof window !== "undefined" ? parseDeckQueryParams(window.location.search) : {};
    const time = nowClock();
    const initial = createInitialImmersiveState({
      monthlyRent: q.monthlyRent,
      ownDealsPerYear: q.ownDealsPerYear,
      referredDealsPerYear: q.referredDealsPerYear,
      agencyName: q.agencyName,
      propertyName: q.propertyName,
      bookingUrl: q.bookingUrl,
      whatsappPhone: q.whatsappPhone,
      time,
    });
    return buildCaseStudyInitialState(initial, time);
  });

  const [introOpen, setIntroOpen] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const q = parseDeckQueryParams(window.location.search);
    const hasPersonalizedParams = Boolean(
      q.agencyName ||
        q.propertyName ||
        q.monthlyRent ||
        q.ownDealsPerYear ||
        q.referredDealsPerYear
    );
    return !hasPersonalizedParams;
  });
  const [intakeOpen, setIntakeOpen] = useState<boolean>(false);
  const [intakeStartStep, setIntakeStartStep] = useState<1 | 2>(1);
  const [hasEnteredDemo, setHasEnteredDemo] = useState<boolean>(() => !introOpen);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [pitchSlide, setPitchSlide] = useState<PitchSlideIndex>(0);
  const [mobileTab, setMobileTab] = useState<"pitch" | "whatsapp">("pitch");
  const [unreadWhatsApp, setUnreadWhatsApp] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [objectionsOpen, setObjectionsOpen] = useState(false);
  const [activeEvidence, setActiveEvidence] = useState<EvidenceKind | null>(null);
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const [videosOpen, setVideosOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);

  const chapters = useMemo(
    () => getOperationChapters(state.operationFocus),
    [state.operationFocus]
  );

  const activeChapterIdx = useMemo(() => {
    const found = chapters.findIndex((c) => c.slide === pitchSlide);
    return found >= 0 ? found : 0;
  }, [chapters, pitchSlide]);

  const stateRef = useRef(state);
  stateRef.current = state;

  const chaptersRef = useRef(chapters);
  chaptersRef.current = chapters;

  const activeChapterIdxRef = useRef(activeChapterIdx);
  activeChapterIdxRef.current = activeChapterIdx;

  const mobileTabRef = useRef(mobileTab);
  mobileTabRef.current = mobileTab;

  const objectionsBoxRef = useRef<HTMLDivElement | null>(null);
  const replyTimersRef = useRef<number[]>([]);
  const firedSyncBeatsRef = useRef<Set<string>>(new Set());
  const postedUserSummaryRef = useRef<boolean>(false);

  const clearTimers = useCallback(() => {
    replyTimersRef.current.forEach((id) => window.clearTimeout(id));
    replyTimersRef.current = [];
    setIsTyping(false);
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // When entering Act 05 (Tu operación), bridge WhatsApp cleanly to the prospect's real numbers once
  useEffect(() => {
    if (intakeOpen || pitchSlide !== 6 || postedUserSummaryRef.current) return;
    postedUserSummaryRef.current = true;
    const summaryBeat = buildUserOperationSummaryBeat(stateRef.current);
    setState((prev) => applySceneBeatState(prev, summaryBeat, nowClock()));
  }, [intakeOpen, pitchSlide]);

  // Close objections popover on outside click or Escape
  useEffect(() => {
    if (!objectionsOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (objectionsBoxRef.current && !objectionsBoxRef.current.contains(e.target as Node)) {
        setObjectionsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setObjectionsOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [objectionsOpen]);

  // Real-time beat-by-beat synchronization driven directly by the active video's clock
  const handleVideoTime = useCallback((videoId: VideoId, currentSec: number) => {
    const beats = buildVideoSyncedBeats(stateRef.current, videoId);
    const dueBeats = beats.filter(
      (b) => b.atSec <= currentSec && !firedSyncBeatsRef.current.has(b.id)
    );

    if (dueBeats.length > 0) {
      dueBeats.forEach((b) => firedSyncBeatsRef.current.add(b.id));
      const time = nowClock();
      let incomingCount = 0;

      setState((prev) => {
        let next = consumePlayableButtonsState(prev);
        for (const beat of dueBeats) {
          if (beat.side === "in") incomingCount += 1;
          next = applySceneBeatState(next, beat, time);
        }
        return next;
      });

      if (incomingCount > 0 && mobileTabRef.current === "pitch") {
        setUnreadWhatsApp((c) => c + incomingCount);
      }
    }

    const upcomingIncoming = beats.find(
      (b) =>
        b.side === "in" &&
        !firedSyncBeatsRef.current.has(b.id) &&
        b.atSec > currentSec &&
        b.atSec - currentSec <= 1.25
    );
    setIsTyping(Boolean(upcomingIncoming));
  }, []);

  const handleVideoReplay = useCallback((videoId: VideoId) => {
    const beats = buildVideoSyncedBeats(stateRef.current, videoId);
    beats.forEach((b) => firedSyncBeatsRef.current.delete(b.id));
    setIsTyping(false);
  }, []);

  const handleCobrarEvent = useCallback((eventKey: CobrarInteractiveKey) => {
    const dedupKey = `cobrar-interactive-${eventKey}`;
    if (firedSyncBeatsRef.current.has(dedupKey)) return;
    firedSyncBeatsRef.current.add(dedupKey);

    const beats = buildCobrarInteractiveBeats(eventKey);
    const time = nowClock();
    let incomingCount = 0;

    setState((prev) => {
      let next = consumePlayableButtonsState(prev);
      for (const beat of beats) {
        if (beat.side === "in") incomingCount += 1;
        next = applySceneBeatState(next, beat, time);
      }
      return next;
    });

    if (incomingCount > 0 && mobileTabRef.current === "pitch") {
      setUnreadWhatsApp((c) => c + incomingCount);
    }
  }, []);

  const runPlayableMove = useCallback(
    (targetStage: 1 | 2 | 3 | 4) => {
      clearTimers();
      setPitchSlide(targetStage === 2 ? 1 : targetStage);
      setState((prev) => consumePlayableButtonsState(prev));

      const beats = buildPlayableMoveBeats(stateRef.current, targetStage);
      let elapsed = 0;

      beats.forEach((beat, idx) => {
        if (beat.side === "in" && beat.delayMs > 100) {
          const typingId = window.setTimeout(() => setIsTyping(true), elapsed + 30);
          replyTimersRef.current.push(typingId);
        }

        elapsed += beat.delayMs;
        const isLast = idx === beats.length - 1;

        const beatId = window.setTimeout(() => {
          if (beat.side === "in") {
            setIsTyping(false);
            if (mobileTabRef.current === "pitch") {
              setUnreadWhatsApp((c) => c + 1);
            }
          }
          setState((prev) => applySceneBeatState(prev, beat, nowClock()));
          if (isLast) setIsTyping(false);
        }, elapsed);
        replyTimersRef.current.push(beatId);
      });
    },
    [clearTimers]
  );

  const handleApproveVisit = useCallback(
    (sourceMessageId?: string) => {
      clearTimers();
      setIsTyping(true);
      const timerId = window.setTimeout(() => {
        setIsTyping(false);
        if (mobileTabRef.current === "pitch") {
          setUnreadWhatsApp((c) => c + 1);
        }
        setState((prev) => approvePlumberVisitState(prev, sourceMessageId, nowClock()));
      }, 240);
      replyTimersRef.current.push(timerId);
    },
    [clearTimers]
  );

  const handleSelectPitchSlide = useCallback((target: PitchSlideIndex) => {
    setIsTyping(false);
    setPitchSlide(target);
  }, []);

  const handleAdvancePitch = useCallback(() => {
    const list = chaptersRef.current;
    const idx = activeChapterIdxRef.current;
    if (idx < list.length - 1) {
      setIsTyping(false);
      setPitchSlide(list[idx + 1].slide);
    } else {
      setRegisterOpen(true);
    }
  }, []);

  const handlePrevPitch = useCallback(() => {
    const list = chaptersRef.current;
    const idx = activeChapterIdxRef.current;
    if (idx > 0) {
      setIsTyping(false);
      setPitchSlide(list[idx - 1].slide);
    }
  }, []);

  const handlePlayNextStage = useCallback(
    (targetStage: PlayableStage) => {
      if (targetStage === 1 || targetStage === 2 || targetStage === 3 || targetStage === 4) {
        runPlayableMove(targetStage);
      } else if (targetStage === 5) {
        handleApproveVisit();
      }
    },
    [runPlayableMove, handleApproveVisit]
  );

  const queueFreeTextReply = useCallback((userText: string, faqId?: string) => {
    const time = nowClock();
    setState((prev) => createOutgoingUserMessage(prev, userText, faqId, time));
    setIsTyping(true);
    const timerId = window.setTimeout(() => {
      setIsTyping(false);
      if (mobileTabRef.current === "pitch") {
        setUnreadWhatsApp((c) => c + 1);
      }
      setState((prev) => applyTlachitoFreeTextState(prev, userText, nowClock()));
    }, 260);
    replyTimersRef.current.push(timerId);
  }, []);

  const handleSelectFaq = useCallback(
    (id: string, prompt: string) => {
      queueFreeTextReply(prompt, id);
    },
    [queueFreeTextReply]
  );

  const handleTriggerLiveObjection = useCallback(
    (id: string, prompt: string) => {
      setObjectionsOpen(false);
      queueFreeTextReply(prompt, id);
    },
    [queueFreeTextReply]
  );

  const handleSendText = useCallback(
    (text: string) => {
      queueFreeTextReply(text);
    },
    [queueFreeTextReply]
  );

  const handleOpenFaqMenu = useCallback(() => {
    setState((prev) => appendFaqMenuState(prev, "Claro, ¿qué quieres saber?", nowClock()));
  }, []);

  const handlePlayVideo = useCallback((videoId?: VideoId) => {
    if (videoId === "cobrar") {
      setPitchSlide(3);
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        setMobileTab("pitch");
      }
      return;
    }
    if (videoId) {
      setState((prev) => ({ ...prev, activeVideoId: videoId }));
    }
    setVideosOpen(true);
  }, []);

  const handleUpdateScenario = useCallback(
    (
      patch: Partial<{
        monthlyRent: number;
        ownDealsPerYear: number;
        referredDealsPerYear: number;
        carteraCustomized: boolean;
        agencyName: string;
        propertyName: string;
      }>
    ) => {
      setState((prev) => updateScenarioState(prev, patch));
    },
    []
  );

  const handleCompleteIntake = useCallback(
    (profile: OperationProfileInput) => {
      clearTimers();
      firedSyncBeatsRef.current.clear();
      postedUserSummaryRef.current = false;
      setUnreadWhatsApp(0);
      setPitchSlide(getInitialChapterSlide(profile.operationFocus));
      const time = nowClock();
      setState((prev) => {
        const fresh = createInitialImmersiveState({
          bookingUrl: prev.bookingUrl,
          whatsappPhone: prev.whatsappPhone,
          time,
        });
        const profiled = applyOperationProfileState(fresh, profile);
        return buildCaseStudyInitialState(profiled, time);
      });
      setHasEnteredDemo(true);
      setIntroOpen(false);
      setIntakeOpen(false);
    },
    [clearTimers]
  );

  const handleStartFromIntro = useCallback((focus: OperationFocus) => {
    setSoundEnabled(true);
    setState((prev) => ({
      ...prev,
      operationFocus: focus,
      orgProfileId: "independiente",
      monthlyRentalsOperated: 2,
    }));
    setPitchSlide(getInitialChapterSlide(focus));
    setIntakeStartStep(2);
    setIntroOpen(false);
    setIntakeOpen(true);
  }, []);

  const handleSkipIntake = useCallback(() => {
    setPitchSlide((cur) => (cur === 0 ? getInitialChapterSlide(stateRef.current.operationFocus) : cur));
    setHasEnteredDemo(true);
    setIntroOpen(false);
    setIntakeOpen(false);
  }, []);

  const handleReset = useCallback(() => {
    clearTimers();
    firedSyncBeatsRef.current.clear();
    postedUserSummaryRef.current = false;
    setUnreadWhatsApp(0);
    setObjectionsOpen(false);
    const time = nowClock();
    const q = typeof window !== "undefined" ? parseDeckQueryParams(window.location.search) : {};
    const fresh = createInitialImmersiveState({
      monthlyRent: q.monthlyRent,
      ownDealsPerYear: q.ownDealsPerYear,
      referredDealsPerYear: q.referredDealsPerYear,
      agencyName: q.agencyName,
      propertyName: q.propertyName,
      bookingUrl: q.bookingUrl,
      whatsappPhone: q.whatsappPhone,
      time,
    });
    setState(buildCaseStudyInitialState(fresh, time));
    setPitchSlide(0);
  }, [clearTimers]);

  // Presenter keyboard shortcuts (1-5 acts, ArrowLeft/Right, O objections, Shift+R reset)
  useEffect(() => {
    const anyModalOpen = Boolean(
      introOpen ||
        intakeOpen ||
        activeEvidence ||
        comparisonOpen ||
        videosOpen ||
        summaryOpen ||
        registerOpen
    );
    const onKeyDown = (e: KeyboardEvent) => {
      if (anyModalOpen || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= chaptersRef.current.length) {
        handleSelectPitchSlide(chaptersRef.current[num - 1].slide);
      } else if (e.key === "ArrowRight") {
        handleAdvancePitch();
      } else if (e.key === "ArrowLeft") {
        handlePrevPitch();
      } else if (e.key.toLowerCase() === "o") {
        setObjectionsOpen((v) => !v);
      } else if (e.shiftKey && e.key.toLowerCase() === "r") {
        handleReset();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    introOpen,
    intakeOpen,
    activeEvidence,
    comparisonOpen,
    videosOpen,
    summaryOpen,
    registerOpen,
    handleSelectPitchSlide,
    handleAdvancePitch,
    handlePrevPitch,
    handleReset,
  ]);

  const phoneProperty = pitchSlide === 6 ? state.propertyName : CASE_STUDY_PROPERTY;
  const phoneRent = pitchSlide === 6 ? state.monthlyRent : CASE_STUDY_RENT;

  const sharedPhoneProps = {
    messages: state.messages,
    propertyName: phoneProperty,
    monthlyRent: phoneRent,
    isTyping,
    islandStatus: state.islandStatus,
    askedFaqIds: state.askedFaqIds,
    onPlayNextStage: handlePlayNextStage,
    onApproveVisit: handleApproveVisit,
    onSelectFaq: handleSelectFaq,
    onSendText: handleSendText,
    onOpenFaqMenu: handleOpenFaqMenu,
    onPlayVideo: handlePlayVideo,
    onOpenCartera: () => {
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        setMobileTab("pitch");
      }
      handleSelectPitchSlide(6);
    },
    onOpenEvidence: setActiveEvidence,
    onOpenRegister: () => setRegisterOpen(true),
    onReset: handleReset,
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait" initial={false}>
        {introOpen ? (
          <motion.div
            key="intro-stage"
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985, filter: "blur(3px)" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <DemoIntroCover
              onSelectFocus={handleStartFromIntro}
              onSkipToDemo={handleSkipIntake}
            />
          </motion.div>
        ) : intakeOpen ? (
          <motion.div
            key="intake-stage"
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985, filter: "blur(3px)" }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <OperationIntakeView
              initialAgencyName={state.agencyName}
              initialPropertyName={state.propertyName}
              initialMonthlyRent={state.monthlyRent}
              initialMonthlyRentals={state.monthlyRentalsOperated}
              initialOrgProfileId={state.orgProfileId}
              initialEconomicSegmentId={state.economicSegmentId}
              initialOperationFocus={state.operationFocus}
              initialPain={state.primaryPain}
              initialStep={intakeStartStep}
              isRevisit={hasEnteredDemo}
              onComplete={handleCompleteIntake}
              onSkip={handleSkipIntake}
              onBackToIntro={() => {
                setIntakeOpen(false);
                setIntroOpen(true);
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="keynote-stage"
            initial={{ opacity: 0, scale: 0.992 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="h-dvh w-full overflow-hidden flex flex-col bg-[#F5F4F0] text-[#0F172A]"
          >
            {/* Strict 3-Zone Quiet Top Bar */}
            <header className="h-[52px] px-5 lg:px-8 bg-white border-b border-[#E4E7EC] flex items-center justify-between gap-8 shrink-0 z-30">
              <button
                type="button"
                onClick={handleReset}
                className="text-[18px] font-extrabold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                tlach.ai
              </button>

              <nav
                aria-label="Herramientas de la presentación"
                className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-[#475569]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setIntakeStartStep(1);
                    setIntakeOpen(true);
                  }}
                  className="py-1 whitespace-nowrap shrink-0 hover:text-[#0F172A] transition-colors cursor-pointer"
                >
                  Tu operación
                </button>
                <button
                  type="button"
                  onClick={() => setComparisonOpen(true)}
                  className="py-1 whitespace-nowrap shrink-0 hover:text-[#0F172A] transition-colors cursor-pointer"
                >
                  Comparar
                </button>
                <button
                  type="button"
                  onClick={() => setSummaryOpen(true)}
                  className="py-1 whitespace-nowrap shrink-0 hover:text-[#0F172A] transition-colors cursor-pointer"
                >
                  Resumen PDF
                </button>
                <button
                  type="button"
                  onClick={() => setVideosOpen(true)}
                  className="py-1 whitespace-nowrap shrink-0 hover:text-[#0F172A] transition-colors cursor-pointer"
                >
                  Videos
                </button>
              </nav>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIntakeStartStep(1);
                    setIntakeOpen(true);
                  }}
                  aria-label="Adaptar operación"
                  className="md:hidden w-9 h-9 rounded-lg border border-[#E2E8F0] text-[#008069] flex items-center justify-center cursor-pointer"
                >
                  <ClipboardList className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSummaryOpen(true)}
                  aria-label="Resumen PDF"
                  className="md:hidden w-9 h-9 rounded-lg border border-[#E2E8F0] text-[#1F3A5F] flex items-center justify-center cursor-pointer"
                >
                  <FileDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setVideosOpen(true)}
                  aria-label="Videos reales"
                  className="md:hidden w-9 h-9 rounded-lg border border-[#E2E8F0] text-[#1F3A5F] flex items-center justify-center cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={() => setRegisterOpen(true)}
                  className="px-4 py-2 rounded-lg bg-[#008069] hover:bg-[#016B58] text-white text-[13px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008069]"
                >
                  Empezar gratis
                </button>
              </div>
            </header>

            {/* Continuous Keynote Progress Line */}
            <div className="h-[2.5px] w-full bg-[#E4E7EC] overflow-hidden shrink-0" aria-hidden="true">
              <motion.div
                className="h-full w-full origin-left bg-gradient-to-r from-[#1F3A5F] via-[#008069] to-[#1DAB61]"
                initial={false}
                animate={{ scaleX: (activeChapterIdx + 1) / chapters.length }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            {/* SINGLE-VIEWPORT KEYNOTE STAGE */}
            <main className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
              <motion.div
                aria-hidden="true"
                className="hidden lg:block pointer-events-none absolute inset-0"
                animate={{ backgroundImage: SLIDE_STAGE_AURA[pitchSlide] }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              />

              {/* Desktop 2-Column Keynote Stage */}
              <div className="relative z-10 hidden lg:grid flex-1 min-h-0 max-w-[1320px] w-full mx-auto px-8 py-4 grid-cols-[minmax(0,1fr)_400px] gap-12 items-center">
                <PlayableConsole
                  state={state}
                  pitchSlide={pitchSlide}
                  chapters={chapters}
                  isBusy={false}
                  soundEnabled={soundEnabled}
                  onToggleSound={() => setSoundEnabled((s) => !s)}
                  onAdvancePitch={handleAdvancePitch}
                  onApproveVisit={() => handleApproveVisit()}
                  onCobrarEvent={handleCobrarEvent}
                  onVideoTime={handleVideoTime}
                  onVideoReplay={handleVideoReplay}
                  onOpenEvidence={setActiveEvidence}
                  onOpenComparison={() => setComparisonOpen(true)}
                  onOpenVideo={handlePlayVideo}
                  onOpenSummary={() => setSummaryOpen(true)}
                  onOpenRegister={() => setRegisterOpen(true)}
                  onUpdateCartera={(patch) =>
                    handleUpdateScenario({ ...patch, carteraCustomized: true })
                  }
                />

                <div className="h-full max-h-[740px] flex items-center justify-center">
                  <WhatsAppPhone {...sharedPhoneProps} />
                </div>
              </div>

              {/* Quiet Chronological 5-Act Bottom Presenter Rail */}
              <footer
                aria-label="Capítulos de la presentación"
                className="hidden lg:flex h-[48px] px-8 bg-white/90 backdrop-blur-sm border-t border-[#E4E7EC] items-center justify-between gap-4 shrink-0 relative z-20"
              >
                <div
                  role="tablist"
                  aria-label="Recorrido cronológico"
                  className="flex items-center gap-1 overflow-x-auto no-scrollbar"
                >
                  {chapters.map((chap) => {
                    const active = pitchSlide === chap.slide;
                    const completed =
                      (chap.slide === 1 && state.checkUnlocked) ||
                      (chap.slide === 3 && state.paymentSettled) ||
                      (chap.slide === 4 && state.visitApproved);

                    return (
                      <button
                        key={`${chap.slide}-${chap.code}`}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleSelectPitchSlide(chap.slide)}
                        className={`relative h-8 px-3 rounded-lg text-[12px] flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors duration-200 ${
                          active
                            ? "text-white font-semibold"
                            : completed
                              ? "text-[#166534] font-semibold hover:bg-[#F0FDF4]"
                              : "text-[#475569] font-medium hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="keynote-chapter-pill"
                            transition={{ type: "spring", stiffness: 390, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-[#1F3A5F] shadow-[0_4px_12px_rgba(31,58,95,0.22)]"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          {completed && !active ? (
                            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <span
                              className={`text-[11px] font-semibold tabular-nums ${
                                active ? "text-white/80" : "text-[#94A3B8]"
                              }`}
                            >
                              {chap.code}
                            </span>
                          )}
                          <span>{chap.label}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Live Objection Quick-Fire Drawer */}
                  <div ref={objectionsBoxRef} className="relative">
                    <AnimatePresence>
                      {objectionsOpen && (
                        <motion.div
                          key="objections-popover"
                          role="menu"
                          aria-label="Responder objeción en el iPhone"
                          initial={{ opacity: 0, y: 10, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.97 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute right-0 bottom-11 w-[300px] bg-white border border-[#D8DEE6] rounded-2xl shadow-[0_18px_42px_rgba(15,23,42,0.16)] p-2 z-40"
                        >
                          <div className="px-3 py-2 border-b border-[#ECEFF3]">
                            <span className="text-[12px] font-bold text-[#0F172A]">
                              Preguntas frecuentes en el chat
                            </span>
                          </div>
                          <div className="py-1 space-y-0.5">
                            {LIVE_OBJECTIONS.map((obj) => {
                              const answered = state.askedFaqIds.includes(obj.id);
                              return (
                                <button
                                  key={obj.id}
                                  type="button"
                                  role="menuitem"
                                  onClick={() => handleTriggerLiveObjection(obj.id, obj.prompt)}
                                  className="w-full px-3 py-2 rounded-xl text-left text-[12.5px] font-semibold text-[#0F172A] hover:bg-[#F0FDF4] hover:text-[#008069] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                                >
                                  <span>{obj.label}</span>
                                  {answered ? (
                                    <Check
                                      className="w-3.5 h-3.5 text-[#16A34A] shrink-0"
                                      aria-label="Respondida"
                                    />
                                  ) : (
                                    <ChevronRight
                                      className="w-3.5 h-3.5 text-[#94A3B8] shrink-0"
                                      aria-hidden="true"
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          <div className="pt-1.5 mt-1 border-t border-[#ECEFF3]">
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setObjectionsOpen(false);
                                setComparisonOpen(true);
                              }}
                              className="w-full px-3 py-2 rounded-xl text-left text-[12px] font-bold text-[#1F3A5F] bg-[#F8FAFC] hover:bg-[#EFF6FF] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                            >
                              <span className="inline-flex items-center gap-2">
                                <Scale
                                  className="w-3.5 h-3.5 text-[#008069] shrink-0"
                                  aria-hidden="true"
                                />
                                <span>Comparar vs. póliza tradicional</span>
                              </span>
                              <ChevronRight
                                className="w-3.5 h-3.5 text-[#64748B] shrink-0"
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <button
                      type="button"
                      aria-expanded={objectionsOpen}
                      aria-haspopup="menu"
                      onClick={() => setObjectionsOpen((v) => !v)}
                      className={`h-8 px-2.5 rounded-lg text-[12px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                        objectionsOpen
                          ? "bg-[#008069] text-white"
                          : "text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
                      }`}
                    >
                      <MessageSquareText className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Objeciones</span>
                      <ChevronUp
                        className={`w-3.5 h-3.5 transition-transform ${
                          objectionsOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <span aria-hidden="true" className="h-4 w-px bg-[#E2E8F0] mx-0.5" />

                  <button
                    type="button"
                    disabled={activeChapterIdx === 0}
                    onClick={handlePrevPitch}
                    aria-label="Capítulo anterior"
                    className="w-8 h-8 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] disabled:opacity-35 text-[#334155] flex items-center justify-center cursor-pointer disabled:cursor-default"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={activeChapterIdx === chapters.length - 1}
                    onClick={handleAdvancePitch}
                    aria-label="Siguiente capítulo"
                    className="w-8 h-8 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] disabled:opacity-35 text-[#0F172A] flex items-center justify-center cursor-pointer disabled:cursor-default"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </footer>

              {/* Mobile Dual-Tab Experience */}
              <div className="lg:hidden flex-1 min-h-0 flex flex-col">
                <div
                  role="tablist"
                  aria-label="Cambiar entre presentación y WhatsApp en vivo"
                  className="bg-white border-b border-[#E4E7EC] px-3 py-1.5 grid grid-cols-2 gap-1.5 shrink-0"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mobileTab === "pitch"}
                    onClick={() => setMobileTab("pitch")}
                    className={`h-9 rounded-lg text-[12.5px] font-bold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                      mobileTab === "pitch"
                        ? "bg-[#1F3A5F] text-white"
                        : "bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    <Presentation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Recorrido · {activeChapterIdx + 1}/{chapters.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={mobileTab === "whatsapp"}
                    onClick={() => {
                      setMobileTab("whatsapp");
                      setUnreadWhatsApp(0);
                    }}
                    className={`h-9 rounded-lg text-[12.5px] font-bold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                      mobileTab === "whatsapp"
                        ? "bg-[#008069] text-white"
                        : "bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>WhatsApp en vivo</span>
                    {unreadWhatsApp > 0 && mobileTab !== "whatsapp" && (
                      <span className="text-[11px] font-extrabold tabular-nums text-[#008069]">
                        ({unreadWhatsApp})
                      </span>
                    )}
                  </button>
                </div>

                {mobileTab === "pitch" ? (
                  <div className="flex-1 min-h-0 overflow-y-auto bg-[#F5F4F0]">
                    <PlayableConsole
                      state={state}
                      pitchSlide={pitchSlide}
                      chapters={chapters}
                      isBusy={false}
                      soundEnabled={soundEnabled}
                      onToggleSound={() => setSoundEnabled((s) => !s)}
                      mobileMode
                      onAdvancePitch={handleAdvancePitch}
                      onPrevPitch={handlePrevPitch}
                      onApproveVisit={() => handleApproveVisit()}
                      onCobrarEvent={handleCobrarEvent}
                      onVideoTime={handleVideoTime}
                      onVideoReplay={handleVideoReplay}
                      onOpenEvidence={setActiveEvidence}
                      onOpenComparison={() => setComparisonOpen(true)}
                      onOpenVideo={handlePlayVideo}
                      onOpenSummary={() => setSummaryOpen(true)}
                      onOpenRegister={() => setRegisterOpen(true)}
                      onSwitchToWhatsApp={() => {
                        setMobileTab("whatsapp");
                        setUnreadWhatsApp(0);
                      }}
                      onUpdateCartera={(patch) =>
                        handleUpdateScenario({ ...patch, carteraCustomized: true })
                      }
                    />
                  </div>
                ) : (
                  <div className="flex-1 min-h-0">
                    <WhatsAppPhone {...sharedPhoneProps} fillMobile />
                  </div>
                )}
              </div>
            </main>

            {/* On-Demand Modals — Evidence strictly homologated to Ámsterdam 73 ($24,500) */}
            <EvidenceModal
              kind={activeEvidence}
              onClose={() => setActiveEvidence(null)}
              propertyName={CASE_STUDY_PROPERTY}
              agencyName={state.agencyName}
              monthlyRent={CASE_STUDY_RENT}
              visitApproved={state.visitApproved}
              onApproveVisit={() => handleApproveVisit()}
            />

            <ComparisonModal
              open={comparisonOpen}
              agencyName={state.agencyName}
              propertyName={state.propertyName}
              monthlyRent={state.monthlyRent}
              onClose={() => setComparisonOpen(false)}
              onShowInWhatsApp={() => {
                handleTriggerLiveObjection("obj-fianza", "¿Piden fianza, aval o póliza jurídica?");
                if (typeof window !== "undefined" && window.innerWidth < 1024) {
                  setMobileTab("whatsapp");
                  setUnreadWhatsApp(0);
                }
              }}
              onOpenRegister={() => setRegisterOpen(true)}
            />

            <VideoTheaterModal
              open={videosOpen}
              activeVideoId={state.activeVideoId}
              onSelectVideo={(id) => setState((prev) => ({ ...prev, activeVideoId: id }))}
              onClose={() => setVideosOpen(false)}
            />

            <ExecutiveSummaryModal
              open={summaryOpen}
              state={state}
              onOpenRegister={() => setRegisterOpen(true)}
              onClose={() => setSummaryOpen(false)}
            />

            <BookingModal
              open={registerOpen}
              onClose={() => setRegisterOpen(false)}
              monthlyRent={state.monthlyRent}
              ownDealsPerYear={state.ownDealsPerYear}
              referredDealsPerYear={state.referredDealsPerYear}
              carteraCustomized={state.carteraCustomized}
              agencyName={state.agencyName}
              propertyName={state.propertyName}
              initialBookingUrl={state.bookingUrl}
              initialWhatsAppPhone={state.whatsappPhone}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
