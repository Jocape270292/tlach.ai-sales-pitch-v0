import React, { useCallback, useEffect, useRef, useState } from "react";
import { Calculator, Play } from "lucide-react";
import { calculateRentalScenario, formatMxn, parseDeckQueryParams } from "./deckEconomics";
import {
  appendFaqMenuState,
  applySceneBeatState,
  applyTlachitoFreeTextState,
  approvePlumberVisitState,
  buildPlayableMoveBeats,
  consumePlayableButtonsState,
  createInitialImmersiveState,
  createOutgoingUserMessage,
  type EvidenceKind,
  type ImmersiveState,
  type PlayableStage,
  updateScenarioState,
  type VideoId,
} from "./immersiveEngine";
import { PlayableConsole } from "./components/PlayableConsole";
import { WhatsAppPhone } from "./components/WhatsAppPhone";
import { EvidenceModal } from "./components/EvidenceModal";
import { VideoTheaterModal } from "./components/VideoTheaterModal";
import { CarteraModal } from "./components/CarteraModal";
import { BookingModal } from "./components/BookingModal";

function nowClock(): string {
  return new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false });
}

export default function App() {
  const [state, setState] = useState<ImmersiveState>(() => {
    const q = typeof window !== "undefined" ? parseDeckQueryParams(window.location.search) : {};
    return createInitialImmersiveState({
      monthlyRent: q.monthlyRent,
      ownDealsPerYear: q.ownDealsPerYear,
      referredDealsPerYear: q.referredDealsPerYear,
      agencyName: q.agencyName,
      bookingUrl: q.bookingUrl,
      time: nowClock(),
    });
  });

  const [isTyping, setIsTyping] = useState(false);
  const [activeEvidence, setActiveEvidence] = useState<EvidenceKind | null>(null);
  const [videosOpen, setVideosOpen] = useState(false);
  const [carteraOpen, setCarteraOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;

  const replyTimersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    replyTimersRef.current.forEach((id) => window.clearTimeout(id));
    replyTimersRef.current = [];
    setIsTyping(false);
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const runPlayableMove = useCallback(
    (targetStage: 1 | 2 | 3 | 4) => {
      clearTimers();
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
          if (beat.side === "in") setIsTyping(false);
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
        setState((prev) => approvePlumberVisitState(prev, sourceMessageId, nowClock()));
      }, 240);
      replyTimersRef.current.push(timerId);
    },
    [clearTimers]
  );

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

  const handleTriggerNextMove = useCallback(() => {
    const cur = stateRef.current.playableStage;
    if (cur === 0) runPlayableMove(1);
    else if (cur === 1) runPlayableMove(2);
    else if (cur === 2) runPlayableMove(3);
    else if (cur === 3) runPlayableMove(4);
    else if (cur === 4) handleApproveVisit();
    else setRegisterOpen(true);
  }, [runPlayableMove, handleApproveVisit]);

  const handleJumpToStep = useCallback(
    (step: 1 | 2 | 3 | 4) => {
      runPlayableMove(step);
    },
    [runPlayableMove]
  );

  const queueFreeTextReply = useCallback((userText: string, faqId?: string) => {
    const time = nowClock();
    setState((prev) => createOutgoingUserMessage(prev, userText, faqId, time));
    setIsTyping(true);
    const timerId = window.setTimeout(() => {
      setIsTyping(false);
      setState((prev) => applyTlachitoFreeTextState(prev, userText, nowClock()));
    }, 280);
    replyTimersRef.current.push(timerId);
  }, []);

  const handleSelectFaq = useCallback(
    (id: string, prompt: string) => {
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

  const handlePlayVideo = useCallback((videoId: VideoId) => {
    setState((prev) => ({ ...prev, activeVideoId: videoId }));
    setVideosOpen(true);
  }, []);

  const handleUpdateScenario = useCallback(
    (
      patch: Partial<{
        monthlyRent: number;
        ownDealsPerYear: number;
        referredDealsPerYear: number;
        agencyName: string;
        propertyName: string;
      }>
    ) => {
      setState((prev) => updateScenarioState(prev, patch));
    },
    []
  );

  const handleReset = useCallback(() => {
    clearTimers();
    const q = typeof window !== "undefined" ? parseDeckQueryParams(window.location.search) : {};
    setState(
      createInitialImmersiveState({
        monthlyRent: q.monthlyRent,
        ownDealsPerYear: q.ownDealsPerYear,
        referredDealsPerYear: q.referredDealsPerYear,
        agencyName: q.agencyName,
        bookingUrl: q.bookingUrl,
        time: nowClock(),
      })
    );
  }, [clearTimers]);

  // Live-call keyboard shortcuts (1-4 jump, Space/ArrowRight advance, R reset)
  useEffect(() => {
    const anyModalOpen = Boolean(activeEvidence || videosOpen || carteraOpen || registerOpen);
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
      if (e.key === "1") runPlayableMove(1);
      else if (e.key === "2") runPlayableMove(2);
      else if (e.key === "3") runPlayableMove(3);
      else if (e.key === "4") runPlayableMove(4);
      else if (e.key === "ArrowRight") handleTriggerNextMove();
      else if (e.key.toLowerCase() === "r") handleReset();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeEvidence, videosOpen, carteraOpen, registerOpen, runPlayableMove, handleTriggerNextMove, handleReset]);

  const sc = calculateRentalScenario({
    monthlyRent: state.monthlyRent,
    ownDealsPerYear: state.ownDealsPerYear,
    referredDealsPerYear: state.referredDealsPerYear,
  });

  const sharedPhoneProps = {
    messages: state.messages,
    propertyName: state.propertyName,
    monthlyRent: state.monthlyRent,
    isTyping,
    islandStatus: state.islandStatus,
    askedFaqIds: state.askedFaqIds,
    onPlayNextStage: handlePlayNextStage,
    onApproveVisit: handleApproveVisit,
    onSelectFaq: handleSelectFaq,
    onSendText: handleSendText,
    onOpenFaqMenu: handleOpenFaqMenu,
    onPlayVideo: handlePlayVideo,
    onOpenCartera: () => setCarteraOpen(true),
    onOpenEvidence: setActiveEvidence,
    onOpenRegister: () => setRegisterOpen(true),
    onReset: handleReset,
  };

  return (
    <div className="h-dvh w-full overflow-hidden flex flex-col bg-[#F5F4F0] text-[#0F172A]">
      {/* Strict 3-Zone Tool Header (54px) */}
      <header className="h-[52px] lg:h-[56px] px-4 lg:px-8 bg-white border-b border-[#E4E7EC] flex items-center justify-between gap-6 shrink-0 z-30">
        <button
          type="button"
          onClick={handleReset}
          className="text-[18px] font-extrabold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
        >
          tlach.ai
        </button>

        <nav aria-label="Herramientas de la demo" className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-[#475569]">
          <button
            type="button"
            onClick={() => {
              setVideosOpen(false);
              setCarteraOpen(false);
              setRegisterOpen(false);
            }}
            className={`py-1 whitespace-nowrap shrink-0 cursor-pointer ${
              !videosOpen && !carteraOpen
                ? "text-[#0F172A] font-semibold underline decoration-[#1F3A5F] decoration-2 underline-offset-8"
                : "hover:text-[#0F172A]"
            }`}
          >
            Demo en vivo
          </button>
          <button
            type="button"
            onClick={() => setVideosOpen(true)}
            className="py-1 whitespace-nowrap shrink-0 hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            Videos (6)
          </button>
          <button
            type="button"
            onClick={() => setCarteraOpen(true)}
            className="py-1 whitespace-nowrap shrink-0 hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            Tu cartera
          </button>
          <a
            href="/tlach-demo-inmobiliarias-adelanto.html"
            className="py-1 whitespace-nowrap shrink-0 text-[#64748B] hover:text-[#0F172A] transition-colors"
          >
            Slides
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setVideosOpen(true)}
            aria-label="Abrir 6 videos reales"
            className="md:hidden w-9 h-9 rounded-lg border border-[#E2E8F0] text-[#1F3A5F] flex items-center justify-center cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
          </button>
          <button
            type="button"
            onClick={() => setCarteraOpen(true)}
            aria-label="Abrir simulador de cartera"
            className="md:hidden w-9 h-9 rounded-lg border border-[#E2E8F0] text-[#1F3A5F] flex items-center justify-center cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setRegisterOpen(true)}
            className="px-4 py-2 rounded-lg bg-[#1F3A5F] hover:bg-[#172C49] text-white text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3A5F]"
          >
            Registrarme
          </button>
        </div>
      </header>

      {/* SINGLE-VIEWPORT PLAYABLE STAGE (Zero Webpage Scroll) */}
      <main className="flex-1 min-h-0 flex flex-col">
        {/* Desktop 2-Column Playable Tool Stage */}
        <div className="hidden lg:grid max-w-[1260px] w-full h-full mx-auto px-8 py-5 grid-cols-[minmax(0,1fr)_420px] gap-10 items-center">
          <PlayableConsole
            state={state}
            isBusy={isTyping}
            onTriggerNextMove={handleTriggerNextMove}
            onJumpToStep={handleJumpToStep}
            onOpenEvidence={setActiveEvidence}
            onOpenVideos={() => setVideosOpen(true)}
            onOpenCartera={() => setCarteraOpen(true)}
            onOpenRegister={() => setRegisterOpen(true)}
            onReset={handleReset}
            onUpdateCallContext={handleUpdateScenario}
          />

          <div className="h-full max-h-[750px] flex items-center justify-center">
            <WhatsAppPhone {...sharedPhoneProps} />
          </div>
        </div>

        {/* Mobile Full-Screen Playable Ad Stage (Compact Scoreboard + Full-Height Interactive WhatsApp) */}
        <div className="lg:hidden flex-1 min-h-0 flex flex-col">
          <div className="bg-white border-b border-[#E4E7EC] px-3.5 py-2 flex items-center justify-between gap-2 text-[11.5px] shrink-0">
            <div className="flex items-center gap-3 min-w-0 font-mono tabular-nums">
              <span>
                <span className="text-[#64748B] font-sans">Comisión </span>
                <strong className={state.placementCompleted ? "text-[#16A34A]" : "text-[#0F172A]"}>
                  {state.placementCompleted ? formatMxn(sc.commissionTotal) : "$0"}
                </strong>
              </span>
              <span aria-hidden="true" className="text-[#CBD5E1]">
                ·
              </span>
              <span>
                <span className="text-[#64748B] font-sans">Saldo </span>
                <strong className={state.paymentSettled ? "text-[#16A34A]" : "text-[#0F172A]"}>
                  {state.paymentSettled ? "$0" : formatMxn(sc.monthlyRent)}
                </strong>
              </span>
            </div>
            <span className="text-[11px] font-semibold text-[#008069] whitespace-nowrap shrink-0">
              {state.playableStage === 5 ? "Operada ✓" : `Paso ${Math.min(4, state.playableStage + 1)}/4`}
            </span>
          </div>

          <div className="flex-1 min-h-0">
            <WhatsAppPhone {...sharedPhoneProps} fillMobile />
          </div>
        </div>
      </main>

      {/* On-Demand Evidence, Video Theater, Portfolio Simulator & Registration Modals */}
      <EvidenceModal
        kind={activeEvidence}
        onClose={() => setActiveEvidence(null)}
        propertyName={state.propertyName}
        agencyName={state.agencyName}
        monthlyRent={state.monthlyRent}
        visitApproved={state.visitApproved}
        onApproveVisit={() => handleApproveVisit()}
      />

      <VideoTheaterModal
        open={videosOpen}
        activeVideoId={state.activeVideoId}
        onSelectVideo={(id) => setState((prev) => ({ ...prev, activeVideoId: id }))}
        onClose={() => setVideosOpen(false)}
      />

      <CarteraModal
        open={carteraOpen}
        state={state}
        onUpdateScenario={handleUpdateScenario}
        onOpenRegister={() => setRegisterOpen(true)}
        onClose={() => setCarteraOpen(false)}
      />

      <BookingModal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        monthlyRent={state.monthlyRent}
        ownDealsPerYear={state.ownDealsPerYear}
        referredDealsPerYear={state.referredDealsPerYear}
        agencyName={state.agencyName}
        propertyName={state.propertyName}
        initialBookingUrl={state.bookingUrl}
      />
    </div>
  );
}
