import {prospect,intakeFields} from "./prospect";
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
  buildPersonalizedJourneyBeats,
  personalizedProperty,
  buildPlanPreviewMessages,
  type PlanPreviewMode,
  type CobrarInteractiveKey,
  type ChatContext,
  consumePlayableButtonsState,
  createInitialImmersiveState,
  createOutgoingUserMessage,
  type EvidenceKind,
  getInitialChapterSlide,
  getOperationChapters,
  DEMO_VIDEOS,
  getProfileVideos,
  type ImmersiveState,
  LIVE_OBJECTIONS,
  type OperationFocus,
  type OperationProfileInput,
  type PitchSlideIndex,
  type PlayableStage,
  updateScenarioState,
  type VideoId,
} from "./immersiveEngine";
import { RentEditor } from "./components/RentEditor";
import { ProfileSwitcher, type ProfileVolumes } from "./components/ProfileSwitcher";
import { ProductVideoStage } from "./components/ProductVideoStage";
import {
  isColocacionSyncMessageId,
  resolveColocacionStateAtTime,
} from "./scenes/colocacionTimeline";
import { PlayableConsole } from "./components/PlayableConsole";
import { WhatsAppPhone } from "./components/WhatsAppPhone";
import { EvidenceModal } from "./components/EvidenceModal";
import { VideoTheaterModal } from "./components/VideoTheaterModal";
import { BookingModal } from "./components/BookingModal";
import { ExecutiveSummaryModal } from "./components/ExecutiveSummaryModal";
import { OperationIntakeView } from "./components/OperationIntakeView";
import { DemoIntroCover } from "./components/DemoIntroCover";



function nowClock(): string {
  return new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function buildCaseStudyInitialState(base: ImmersiveState, time: string): ImmersiveState {
  const property=personalizedProperty(base);
  const rent=base.monthlyRent.toLocaleString("en-US",{maximumFractionDigits:2});
  return {
    ...base, propertyName:property, islandStatus: "Tu renta · $"+rent, messageSeq:2,
    messages:[
      {id:"msg-1",side:"divider",time,text:`TU RENTA · $${rent}/MES`},
      {id:"msg-2",side:"in",time,text:`Soy Tlachito. Vamos a recorrer una renta de tu operación por $${rent} al mes.`,secondaryAction:{label:"¿Tienes dudas? · Preguntas",kind:"open_faq_menu"}},
    ],
  };
}

export default function App() {
  const lead=useMemo(()=>prospect(window.location.search),[]);
  const [state, setState] = useState<ImmersiveState>(() => {
    const q = typeof window !== "undefined" ? parseDeckQueryParams(window.location.search) : {};
    const time = nowClock();
    const initial = createInitialImmersiveState({
      monthlyRent: q.monthlyRent,
      ownDealsPerYear: q.ownDealsPerYear,
      referredDealsPerYear: q.referredDealsPerYear,
      proPaymentMonths: q.proPaymentMonths,
      agencyName: q.agencyName,
      propertyName: q.propertyName,
      bookingUrl: q.bookingUrl,
      whatsappPhone: q.whatsappPhone,
      time,
    });
    return buildCaseStudyInitialState(initial, time);
  });

  const [introOpen,setIntroOpen]=useState(true);
  const [intakeOpen, setIntakeOpen] = useState<boolean>(false);
  const [intakeStartStep, setIntakeStartStep] = useState<1 | 2 | 3>(1);
  const [hasEnteredDemo, setHasEnteredDemo] = useState<boolean>(() => !introOpen);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [pitchSlide, setPitchSlide] = useState<PitchSlideIndex>(0);
  const [colocacionTimeSec, setColocacionTimeSec] = useState<number>(0);
  const [personalizedChapters,setPersonalizedChapters]=useState<Partial<Record<PitchSlideIndex,boolean>>>({});
  const [planMode,setPlanMode]=useState<PlanPreviewMode>("basic");
  const [mobileTab, setMobileTab] = useState<"pitch" | "whatsapp">("pitch");
  const [unreadWhatsApp, setUnreadWhatsApp] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [objectionsOpen, setObjectionsOpen] = useState(false);
  const [activeEvidence, setActiveEvidence] = useState<EvidenceKind | null>(null);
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

  const currentChapter=chapters[activeChapterIdx];
  const productVideoChapter=[3,4,5].includes(pitchSlide);
  const currentVideo=productVideoChapter?DEMO_VIDEOS.find(v=>v.id===currentChapter.videoId):undefined;
  const showProductVideo=Boolean(currentVideo&&!personalizedChapters[pitchSlide]);
  const openPersonalizedChapter=()=>{setPersonalizedChapters(prev=>({...prev,[pitchSlide]:true}));setMobileTab("pitch");};
  const conversationRef = useRef<ChatContext>("case");
  conversationRef.current = pitchSlide === 2 ? "plans" : pitchSlide === 6 ? "operation" : "case";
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

  const colocacionTimeRef = useRef<number>(colocacionTimeSec);
  colocacionTimeRef.current = colocacionTimeSec;
  const lastColocBeatIdRef = useRef<string>("");

  const applyColocacionSnapshot = useCallback((nextSec: number, force = false) => {
    const clamped = Math.max(0, nextSec);
    setColocacionTimeSec(clamped);
    const snap = resolveColocacionStateAtTime(stateRef.current, clamped);
    if (!force && lastColocBeatIdRef.current === snap.beat.id) return;
    lastColocBeatIdRef.current = snap.beat.id;
    setIsTyping(false);
    setState((prev) => {
      const preserved = prev.messages.filter(
        (m) => m.id !== "msg-1" && m.id !== "msg-2" && !isColocacionSyncMessageId(m.id)
      );
      return {
        ...prev,
        islandStatus: snap.islandStatus,
        placementStep: snap.panelStep,
        checkUnlocked: snap.checkUnlocked,
        placementCompleted: snap.placementCompleted,
        messages: [...snap.messages, ...preserved],
      };
    });
  }, []);

  // Hydrate unified Colocación chat whenever entering Colocación or changing its rent/property
  useEffect(() => {
    if (introOpen || intakeOpen || pitchSlide !== 1) return;
    lastColocBeatIdRef.current = "";
    applyColocacionSnapshot(colocacionTimeRef.current, true);
  }, [introOpen, intakeOpen, pitchSlide, state.monthlyRent, state.propertyName, state.agencyName, applyColocacionSnapshot]);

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
    const beats = buildPersonalizedJourneyBeats(stateRef.current, videoId);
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
          next = applySceneBeatState(next, {...beat, conversation: videoId === "planes" || videoId === "alianza" ? "operation" : "case"}, time);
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
    const beats = buildPersonalizedJourneyBeats(stateRef.current, videoId);
    beats.forEach((b) => firedSyncBeatsRef.current.delete(b.id));
    setIsTyping(false);
  }, []);

  const handleCobrarEvent = useCallback((eventKey: CobrarInteractiveKey) => {
    const dedupKey = `cobrar-interactive-${eventKey}`;
    if (firedSyncBeatsRef.current.has(dedupKey)) return;
    firedSyncBeatsRef.current.add(dedupKey);

    const beats = buildCobrarInteractiveBeats(eventKey,stateRef.current);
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

  useEffect(()=>{
    if(mobileTab!=="whatsapp" || pitchSlide===0||pitchSlide===1||pitchSlide===2||pitchSlide===6||pitchSlide===7) return;
    const videoId=chaptersRef.current.find(c=>c.slide===pitchSlide)?.videoId;
    if(videoId==="cobrar"){handleCobrarEvent("spei-step-0");handleCobrarEvent("spei-step-1");handleCobrarEvent("spei-step-2");}
    else if(videoId){const beats=buildPersonalizedJourneyBeats(stateRef.current,videoId);if(beats.length)handleVideoTime(videoId,beats[beats.length-1].atSec);}
  },[mobileTab,pitchSlide,state.monthlyRent,handleCobrarEvent,handleVideoTime]);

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
    if(!chaptersRef.current.some(c=>c.slide===target)) return;
    if(target===2||target===7) setMobileTab("pitch");
    setIsTyping(false);
    setPitchSlide(target);
  }, []);

  const handleAdvancePitch = useCallback(() => {
    const list = chaptersRef.current;
    const idx = activeChapterIdxRef.current;
    if (idx < list.length - 1) {
      setIsTyping(false);
      if(list[idx+1].slide===2||list[idx+1].slide===7) setMobileTab("pitch");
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
      if(list[idx-1].slide===2||list[idx-1].slide===7) setMobileTab("pitch");
      setPitchSlide(list[idx - 1].slide);
    }
  }, []);

  const handlePlayNextStage = useCallback(
    (targetStage: PlayableStage) => {
      const slide=targetStage===2?1:targetStage===5?4:targetStage;
      if(!chaptersRef.current.some(c=>c.slide===slide)) return;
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
    const context = conversationRef.current;
    setState((prev) => createOutgoingUserMessage(prev, userText, faqId, time, context));
    setIsTyping(true);
    const timerId = window.setTimeout(() => {
      setIsTyping(false);
      if (mobileTabRef.current === "pitch") {
        setUnreadWhatsApp((c) => c + 1);
      }
      setState((prev) => applyTlachitoFreeTextState(prev, userText, nowClock(), context));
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
    setState((prev) => appendFaqMenuState(prev, "Claro, ¿qué quieres saber?", nowClock(), conversationRef.current));
  }, []);

  const handlePlayVideo = useCallback((videoId?: VideoId) => {
    const allowed=getProfileVideos(stateRef.current.operationFocus);
    if(videoId && !allowed.includes(videoId)) return;
    setState(prev=>({...prev,activeVideoId:videoId??(allowed.includes(prev.activeVideoId)?prev.activeVideoId:allowed[0])}));
    setVideosOpen(true);
  },[]);

  const openChapterVideo=(id?:VideoId)=>{
    if(currentVideo&&id===currentVideo.id){setPersonalizedChapters(prev=>({...prev,[pitchSlide]:false}));setMobileTab("pitch");return;}
    handlePlayVideo(id);
  };
  
  const handleUpdateScenario = useCallback(
    (
      patch: Partial<{
        monthlyRent: number;
        ownDealsPerYear: number;
        referredDealsPerYear: number;
        proPaymentMonths: 1 | 3 | 6;
        carteraCustomized: boolean;
        agencyName: string;
        propertyName: string;
      }>
    ) => {
      if(patch.monthlyRent!==undefined&&patch.monthlyRent!==stateRef.current.monthlyRent) clearTimers();
      setState((prev) => {
        const updated=updateScenarioState(prev,patch);
        if(patch.monthlyRent!==undefined && updated.monthlyRent!==prev.monthlyRent){
          firedSyncBeatsRef.current.clear();
          lastColocBeatIdRef.current = "";
          const base=buildCaseStudyInitialState(updated,nowClock());
          const rent=updated.monthlyRent;
          const preservedOps = updated.messages.filter(m=>m.conversation==="operation"&&m.operationSummary);
          if (pitchSlide === 1) {
            const snap = resolveColocacionStateAtTime({...updated, propertyName: base.propertyName}, colocacionTimeRef.current);
            return {...updated, economicSegmentId:rent<12000?"popular":rent<24000?"media":rent<=50000?"residencial":"plus",propertyName:base.propertyName,islandStatus:snap.islandStatus,messages:[...snap.messages,...preservedOps],messageSeq:Math.max(updated.messageSeq,base.messageSeq),checkUnlocked:snap.checkUnlocked,paymentSettled:false,receiptUnlocked:false,visitApproved:false,incidentReported:false,leakUnlocked:false,placementStep:snap.panelStep,placementCompleted:snap.placementCompleted};
          }
          return {...updated, economicSegmentId:rent<12000?"popular":rent<24000?"media":rent<=50000?"residencial":"plus",propertyName:base.propertyName,islandStatus:base.islandStatus,messages:[...base.messages,...preservedOps],messageSeq:Math.max(updated.messageSeq,base.messageSeq),checkUnlocked:false,paymentSettled:false,receiptUnlocked:false,visitApproved:false,incidentReported:false,leakUnlocked:false,placementStep:0,placementCompleted:false};
        }
        return updated;
      });
    },
    [clearTimers, pitchSlide]
  );

  const volumesRef=useRef<ProfileVolumes>({closings:lead.closings,portfolio:lead.portfolio});
  const scenarioByFocus=useRef<Partial<Record<OperationFocus,{ownDealsPerYear:number;referredDealsPerYear:number}>>>({});
  const profileVolumes:ProfileVolumes={
    closings:state.operationFocus==="administracion"?volumesRef.current.closings:state.monthlyRentalsOperated??volumesRef.current.closings,
    portfolio:state.operationFocus==="colocacion"?volumesRef.current.portfolio:state.managedProperties??state.monthlyRentalsOperated??volumesRef.current.portfolio,
  };
  const switchProfile=(focus:OperationFocus,volumes:ProfileVolumes)=>{
    const current=stateRef.current;
    if(focus===current.operationFocus)return;
    const oldFocus=current.operationFocus??"ambas";
    scenarioByFocus.current[oldFocus]={ownDealsPerYear:current.ownDealsPerYear,referredDealsPerYear:current.referredDealsPerYear};
    volumesRef.current=volumes;
    clearTimers();firedSyncBeatsRef.current.clear();postedUserSummaryRef.current=false;
    setMobileTab("pitch");setUnreadWhatsApp(0);
    const nextChapters=getOperationChapters(focus);
    const nextSlide=nextChapters.some(c=>c.slide===pitchSlide)?pitchSlide:nextChapters[1].slide;
    setPitchSlide(nextSlide);
    const time=nowClock();
    const fresh=createInitialImmersiveState({monthlyRent:current.monthlyRent,agencyName:current.agencyName,propertyName:current.propertyName,bookingUrl:current.bookingUrl,whatsappPhone:current.whatsappPhone,proPaymentMonths:current.proPaymentMonths,time});
    const next=applyOperationProfileState(fresh,{
      agencyName:current.agencyName,propertyName:current.propertyName,monthlyRent:current.monthlyRent,
      teamSize:current.teamSize,orgProfileId:current.orgProfileId,economicSegmentId:current.economicSegmentId,
      operationFocus:focus,primaryPain:focus==="colocacion"?"liquidez":"cobranza",
      managedProperties:focus==="colocacion"?undefined:volumes.portfolio,
      monthlyRentalsOperated:focus==="administracion"?volumes.portfolio:volumes.closings,
      ...scenarioByFocus.current[focus],
    });
    const nextState=buildCaseStudyInitialState(next,time);
    lastColocBeatIdRef.current = "";
    if(nextSlide===1){
      const snap=resolveColocacionStateAtTime(nextState,colocacionTimeRef.current);
      lastColocBeatIdRef.current=snap.beat.id;
      setState({
        ...nextState,
        islandStatus:snap.islandStatus,
        placementStep:snap.panelStep,
        checkUnlocked:snap.checkUnlocked,
        placementCompleted:snap.placementCompleted,
        messages:snap.messages,
      });
    } else if(nextSlide===6){
      setState(nextState);
      postedUserSummaryRef.current=true;
      setState(applySceneBeatState(nextState,buildUserOperationSummaryBeat(nextState),time));
    } else {
      setState(nextState);
    }
  };
  
  const handleCompleteIntake = useCallback(
    (profile: OperationProfileInput) => {
      if(profile.operationFocus!=="administracion") volumesRef.current.closings=profile.monthlyRentalsOperated;
      if(profile.operationFocus!=="colocacion") volumesRef.current.portfolio=profile.managedProperties??profile.monthlyRentalsOperated;
      scenarioByFocus.current={};
      clearTimers();
      firedSyncBeatsRef.current.clear();
      lastColocBeatIdRef.current = "";
      setColocacionTimeSec(0);
      postedUserSummaryRef.current = false;
      setPlanMode("basic");
      setPersonalizedChapters({});
      setMobileTab("pitch");
      setUnreadWhatsApp(0);
      setPitchSlide(getInitialChapterSlide(profile.operationFocus));
      const time = nowClock();
      setState((prev) => {
        const fresh = createInitialImmersiveState({
          bookingUrl: prev.bookingUrl,
          whatsappPhone: prev.whatsappPhone,
          proPaymentMonths: prev.proPaymentMonths,
          time,
        });
        const profiled = applyOperationProfileState(fresh, {...profile,ownDealsPerYear:lead.q.ownDealsPerYear,referredDealsPerYear:lead.q.referredDealsPerYear,propertyName:lead.q.propertyName??profile.propertyName});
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
      orgProfileId: lead.org ?? "independiente",
      monthlyRentalsOperated: lead.volume ?? 2,
    }));
    setPitchSlide(getInitialChapterSlide(focus));
    const fields=intakeFields(lead,focus);
    if(!fields.step){
      handleCompleteIntake({agencyName:lead.q.agencyName||"Tu organización",propertyName:lead.q.propertyName??"Tu propiedad",
        monthlyRent:lead.q.monthlyRent!,teamSize:lead.people,managedProperties:focus==="colocacion"?undefined:fields.portfolio,monthlyRentalsOperated:focus==="administracion"?fields.portfolio:fields.closings,orgProfileId:lead.org,
        economicSegmentId:lead.segment,operationFocus:focus,primaryPain:focus==="colocacion"?"liquidez":"cobranza",
        ownDealsPerYear:lead.q.ownDealsPerYear,referredDealsPerYear:lead.q.referredDealsPerYear});
      return;
    }
    setIntakeStartStep(fields.step);
    setIntroOpen(false);
    setIntakeOpen(true);
  }, [lead,handleCompleteIntake]);

  const handleSkipIntake = useCallback(() => {
    setPitchSlide((cur) => (cur === 0 ? getInitialChapterSlide(stateRef.current.operationFocus) : cur));
    setHasEnteredDemo(true);
    setIntroOpen(false);
    setIntakeOpen(false);
  }, []);

  const handleReset = useCallback(() => {
    volumesRef.current={closings:lead.closings,portfolio:lead.portfolio};scenarioByFocus.current={};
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
      proPaymentMonths: q.proPaymentMonths,
      agencyName: q.agencyName,
      propertyName: q.propertyName,
      bookingUrl: q.bookingUrl,
      whatsappPhone: q.whatsappPhone,
      time,
    });
    setState(buildCaseStudyInitialState(fresh, time));
    lastColocBeatIdRef.current = "";
    setColocacionTimeSec(0);
    setIntroOpen(true);setHasEnteredDemo(false);setIntakeOpen(false);setPersonalizedChapters({});
    setPitchSlide(0);
  }, [clearTimers]);

  // Presenter keyboard shortcuts (1-5 acts, ArrowLeft/Right, O objections, Shift+R reset)
  useEffect(() => {
    const anyModalOpen = Boolean(
      introOpen ||
        intakeOpen ||
        activeEvidence ||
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
    videosOpen,
    summaryOpen,
    registerOpen,
    handleSelectPitchSlide,
    handleAdvancePitch,
    handlePrevPitch,
    handleReset,
  ]);

  const operationName = state.agencyName === "Tu inmobiliaria" || state.agencyName === "Tu organización" ? "Tu operación" : state.agencyName;
  const phoneProperty = pitchSlide === 2 ? (planMode==="basic"?"Tu Renta":"Tu Renta Pro") : pitchSlide === 6 ? operationName : personalizedProperty(state);
  const phoneRent = state.monthlyRent;

  const sharedPhoneProps = {
    todayMode: pitchSlide === 0,
    operationFocus: state.operationFocus,
    messages: (pitchSlide === 2 ? [...buildPlanPreviewMessages(state,planMode),...state.messages.filter(m=>m.conversation==="plans")] : state.messages.filter(m => pitchSlide === 6 ? m.conversation === "operation" : m.conversation !== "operation" && m.conversation !== "plans")).map(m=>{const permitted=(action:typeof m.primaryAction)=>!action||action.kind!=="play_next"||chapters.some(c=>c.slide===(action.nextStage===2?1:action.nextStage));return {...m,primaryAction:permitted(m.primaryAction)?m.primaryAction:undefined,secondaryAction:permitted(m.secondaryAction)?m.secondaryAction:undefined}}),
    propertyName: phoneProperty,
    monthlyRent: phoneRent,
    isTyping,
    islandStatus: pitchSlide === 0 ? "Notificaciones pendientes" : pitchSlide === 2 ? phoneProperty : pitchSlide === 6 ? "Tu operación" : state.islandStatus?.startsWith("Tu operación") ? "Caso de renta" : state.islandStatus,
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
            <DemoIntroCover agency={lead.q.agencyName} focus={lead.focus}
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
            <OperationIntakeView known={hasEnteredDemo ? undefined : lead}
              initialTeam={state.teamSize} initialPortfolio={state.managedProperties} initialAgencyName={state.agencyName}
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
            className="h-dvh w-full overflow-hidden flex flex-col bg-transparent text-[#111111]"
          >
            {/* Continuous Keynote Progress Line */}
            <div className="demo-topbar-progress overflow-hidden shrink-0" aria-hidden="true">
              <motion.div
                className="h-full w-full origin-left bg-[#1F3A5F]"
                initial={false}
                animate={{ scaleX: (activeChapterIdx + 1) / chapters.length }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            {/* SINGLE-VIEWPORT KEYNOTE STAGE */}
            <main className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
              

              {/* Desktop 2-Column Keynote Stage */}
              <div className={`relative z-10 hidden lg:grid flex-1 min-h-0 max-w-[1320px] w-full mx-auto px-8 py-4 items-center ${showProductVideo||pitchSlide===2||pitchSlide===6||pitchSlide===7?"grid-cols-1 max-w-[1180px]":"grid-cols-[minmax(0,1fr)_400px] gap-12"}`}>
                {showProductVideo&&currentVideo ? <ProductVideoStage video={currentVideo} chapter={currentChapter} monthlyRent={state.monthlyRent} soundEnabled={soundEnabled} onToggleSound={()=>setSoundEnabled(v=>!v)} onPersonalize={openPersonalizedChapter} onNext={handleAdvancePitch}/> : <PlayableConsole
                  state={state}
                  pitchSlide={pitchSlide}
                  planMode={planMode} onPlanSelect={setPlanMode}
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
                  onOpenVideo={openChapterVideo}
                  onOpenLegacyVideo={handlePlayVideo}
                  colocacionTimeSec={colocacionTimeSec}
                  onColocacionTime={(sec) => applyColocacionSnapshot(sec)}
                  onOpenSummary={() => setSummaryOpen(true)}
                  onOpenRegister={() => setRegisterOpen(true)}
                  onUpdateCartera={(patch) =>
                    handleUpdateScenario({ ...patch, carteraCustomized: true })
                  }
                />}

                {!showProductVideo&&pitchSlide!==2 && pitchSlide!==6 && pitchSlide!==7 && <div className="h-full max-h-[740px] flex items-center justify-center">
                  <WhatsAppPhone {...sharedPhoneProps} />
                </div>}
              </div>

              {/* Quiet Chronological 5-Act Bottom Presenter Rail */}
              <footer
                aria-label="Capítulos de la presentación"
                className="hidden lg:flex h-[48px] px-8 bg-white/90 backdrop-blur-sm border-t border-[#EBE6DF] items-center justify-between gap-4 shrink-0 relative z-20"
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
                              ? "text-[#166534] font-semibold hover:bg-[#E1ECF4]"
                              : "text-[#555555] font-medium hover:text-[#111111] hover:bg-[#F8FAFC]"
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
                  <ProfileSwitcher focus={state.operationFocus??"ambas"} volumes={profileVolumes} onChange={switchProfile}/>
                  <RentEditor monthlyRent={state.monthlyRent} onChange={monthlyRent=>handleUpdateScenario({monthlyRent})}/>
                  <details className="relative group">
                    <summary className="list-none cursor-pointer rounded-lg px-2.5 h-8 grid place-items-center text-[#555555] hover:bg-[#F1F5F9]" aria-label="Herramientas del demo">···</summary>
                    <div className="absolute bottom-10 right-0 w-44 rounded-xl bg-white border border-[#EBE6DF] shadow-lg p-1.5 z-50 text-xs font-semibold">
                      <button className="block w-full p-2 text-left hover:bg-[#E1ECF4] rounded-lg" onClick={handleReset}>Volver al inicio</button>
                      <button className="block w-full p-2 text-left hover:bg-[#E1ECF4] rounded-lg" onClick={()=>{setIntakeStartStep(1);setIntakeOpen(true)}}>Editar operación</button>
                      <button className="block w-full p-2 text-left hover:bg-[#E1ECF4] rounded-lg" onClick={()=>setSummaryOpen(true)}>Resumen PDF</button>
                      <button className="block w-full p-2 text-left hover:bg-[#E1ECF4] rounded-lg" onClick={()=>setVideosOpen(true)}>Videos</button>
                      <button className="block w-full p-2 text-left hover:bg-[#E1ECF4] rounded-lg" onClick={()=>setRegisterOpen(true)}>Empezar</button>
                    </div>
                  </details>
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
                    className="w-8 h-8 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] disabled:opacity-35 text-[#111111] flex items-center justify-center cursor-pointer disabled:cursor-default"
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
                  className="order-last bg-white border-t border-[#EBE6DF] px-3 py-1.5 grid grid-cols-[1fr_1fr_auto] gap-1.5 shrink-0"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mobileTab === "pitch"}
                    onClick={() => setMobileTab("pitch")}
                    className={`h-9 rounded-lg text-[12.5px] font-bold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                      mobileTab === "pitch"
                        ? "bg-[#1F3A5F] text-white"
                        : "bg-[#F1F5F9] text-[#555555] hover:text-[#111111]"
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
                      if(productVideoChapter)setPersonalizedChapters(prev=>({...prev,[pitchSlide]:true}));
                      setMobileTab("whatsapp");
                      setUnreadWhatsApp(0);
                    }}
                    className={`h-9 rounded-lg text-[12.5px] font-bold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                      mobileTab === "whatsapp"
                        ? "bg-[#111111] text-white"
                        : "bg-[#F1F5F9] text-[#555555] hover:text-[#111111]"
                    }`}
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>WhatsApp en vivo</span>
                    {unreadWhatsApp > 0 && mobileTab !== "whatsapp" && (
                      <span className="text-[11px] font-extrabold tabular-nums text-[#1F3A5F]">
                        ({unreadWhatsApp})
                      </span>
                    )}
                  </button>
                  <details className="relative">
                    <summary className="list-none h-9 px-3 grid place-items-center rounded-lg bg-[#F1F5F9] cursor-pointer" aria-label="Herramientas del demo">···</summary>
                    <div className="absolute right-0 bottom-11 w-44 p-1.5 rounded-xl bg-white border border-[#EBE6DF] shadow-lg z-50 text-xs font-semibold">
                      <button className="block w-full text-left p-2" onClick={handleReset}>Volver al inicio</button>
                      <button className="block w-full text-left p-2" onClick={()=>{setIntakeStartStep(1);setIntakeOpen(true)}}>Editar operación</button>
                      <button className="block w-full text-left p-2" onClick={()=>setSummaryOpen(true)}>Resumen PDF</button>
                      <button className="block w-full text-left p-2" onClick={()=>setVideosOpen(true)}>Videos</button>
                      <button className="block w-full text-left p-2" onClick={()=>setRegisterOpen(true)}>Empezar</button>
                    </div>
                  </details>
                  <div className="col-span-3 grid grid-cols-2 gap-1.5">
                    <ProfileSwitcher focus={state.operationFocus??"ambas"} volumes={profileVolumes} onChange={switchProfile}/>
                    <RentEditor monthlyRent={state.monthlyRent} onChange={monthlyRent=>handleUpdateScenario({monthlyRent})}/>
                  </div>
                </div>

                {mobileTab === "pitch" ? (
                  <div className="flex-1 min-h-0 overflow-y-auto bg-transparent">
                    {showProductVideo&&currentVideo ? <ProductVideoStage mobile video={currentVideo} chapter={currentChapter} monthlyRent={state.monthlyRent} soundEnabled={soundEnabled} onToggleSound={()=>setSoundEnabled(v=>!v)} onPersonalize={openPersonalizedChapter} onNext={handleAdvancePitch} onBack={handlePrevPitch}/> : <PlayableConsole
                      state={state}
                      pitchSlide={pitchSlide}
                  planMode={planMode} onPlanSelect={setPlanMode}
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
                          onOpenVideo={openChapterVideo}
                      onOpenLegacyVideo={handlePlayVideo}
                      colocacionTimeSec={colocacionTimeSec}
                      onColocacionTime={(sec) => applyColocacionSnapshot(sec)}
                      onOpenSummary={() => setSummaryOpen(true)}
                      onOpenRegister={() => setRegisterOpen(true)}
                      onSwitchToWhatsApp={() => {
                        setMobileTab("whatsapp");
                        setUnreadWhatsApp(0);
                      }}
                      onUpdateCartera={(patch) =>
                        handleUpdateScenario({ ...patch, carteraCustomized: true })
                      }
                    />}
                  </div>
                ) : (
                  <div className="flex-1 min-h-0">
                    <WhatsAppPhone {...sharedPhoneProps} fillMobile />
                  </div>
                )}
              </div>
            </main>

            {/* Evidence follows the prospect rent. */}
            <EvidenceModal
              kind={activeEvidence}
              onClose={() => setActiveEvidence(null)}
              propertyName={personalizedProperty(state)}
              agencyName={state.agencyName}
              monthlyRent={state.monthlyRent}
              visitApproved={state.visitApproved}
              onApproveVisit={() => handleApproveVisit()}
            />

            <VideoTheaterModal
              focus={state.operationFocus}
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
              proPaymentMonths={state.proPaymentMonths}
              ownDealsPerYear={state.ownDealsPerYear}
              referredDealsPerYear={state.referredDealsPerYear}
              carteraCustomized={state.carteraCustomized}
              agencyName={state.agencyName}
              propertyName={personalizedProperty(state)}
              initialBookingUrl={state.bookingUrl}
              initialWhatsAppPhone={state.whatsappPhone}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
