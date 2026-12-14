import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileSpreadsheet,
  Orbit,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AimedFooter } from '../components/AimedFooter';
import type { AimedModalState } from '../components/AimedModals';
import type { AppRoute } from '../components/Navbar';
import PharmaGalaxy3D, {
  type GalaxyStoryboardState,
  type GalaxyTooltip,
} from '../components/PharmaGalaxy3D';
import GalaxyTooltipCard from '../components/GalaxyTooltipCard';
import {
  CASE_STUDIES,
  DATA_ITEM_SUBS,
  DATA_METRICS,
  GUIDED_DEMO_ROUNDS,
} from '../data/aimedContent';
import { fmt, ONTOLOGY_MODEL } from '../data/ontologyData';
import { CASE_LOGOS, HERO_SLIDES } from '../data/websiteData';

interface HomePageProps {
  onNavigate: (route: AppRoute, params?: { dom?: string; node?: string }) => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenModal: (modal: AimedModalState) => void;
}

interface KeyframePose {
  viewOffsetX: number;
  viewOffsetY: number;
  distScale: number;
  rotY: number;
  elevation: number;
  globalOpacity: number;
}

const STORYBOARD_POSES: KeyframePose[] = [
  // Screen 1: Hero 3-screen carousel — compact galaxy on right (~65%)
  {
    viewOffsetX: -0.17,
    viewOffsetY: 0.02,
    distScale: 1.38,
    rotY: 0,
    elevation: 0.64,
    globalOpacity: 1.0,
  },
  // Screen 2: Product Core Capabilities — rotate 65 deg, push in so clusters frame top/bottom
  {
    viewOffsetX: 0,
    viewOffsetY: 0.04,
    distScale: 0.54,
    rotY: (65 * Math.PI) / 180,
    elevation: 0.42,
    globalOpacity: 0.92,
  },
  // Screen 3: AIMed 智能体 — pull far back, dim galaxy to 15%, deep-space backdrop
  {
    viewOffsetX: 0,
    viewOffsetY: 0,
    distScale: 1.55,
    rotY: 2.05,
    elevation: 0.78,
    globalOpacity: 0.15,
  },
  // Screen 4: 数据底座 — spiral close-up at left 32% (viewOffsetX: +0.18)
  {
    viewOffsetX: 0.18,
    viewOffsetY: 0.02,
    distScale: 0.58,
    rotY: 2.9,
    elevation: 0.5,
    globalOpacity: 1.0,
  },
  // Screen 5: 应用示例 — elevate to upper-right 68% (viewOffsetX: -0.18, viewOffsetY: +0.14)
  {
    viewOffsetX: -0.18,
    viewOffsetY: 0.14,
    distScale: 0.82,
    rotY: 3.8,
    elevation: 0.56,
    globalOpacity: 0.95,
  },
  // Screen 6: Partner Marquee & Footer — panoramic top-down at 25% opacity fading to bottom
  {
    viewOffsetX: 0,
    viewOffsetY: 0.04,
    distScale: 1.16,
    rotY: 4.65,
    elevation: 0.95,
    globalOpacity: 0.25,
  },
];

const CORE_CAPABILITY_METRICS = [
  {
    id: 'hallucination',
    value: '< 1.2%',
    title: '极低事实幻觉率',
    desc: '原稿锚点强约束机制，关键结论强制绑定原始文献与专利出处。',
    tag: '原稿锚点 · 示例占位',
    deliverable: '交付 · 可溯源原稿定位底稿',
    ctaLabel: '查看药品研发方案',
    solutionId: 'drug-rd',
    focusDom: 'rd',
  },
  {
    id: 'sources',
    value: '8 大类',
    title: '核心医药数据源全打通',
    desc: '全面覆盖专利、化合物、文献、序列、临床、药物、活性与靶点。',
    tag: '全库对齐 · 示例占位',
    deliverable: '交付 · 跨库语义关系映射矩阵',
    ctaLabel: '查看临床与医学方案',
    solutionId: 'clinical-med',
    focusDom: 'biomed',
  },
  {
    id: 'jurisdictions',
    value: '150+',
    title: '国家与地区专利及法规覆盖',
    desc: '支持全球主要医药市场 FTO 检索与法律状态动态追踪。',
    tag: '全球法域 · 示例占位',
    deliverable: '交付 · 目标法域 FTO 风险矩阵',
    ctaLabel: '了解专利检索与 FTO',
    solutionId: 'ip-fto',
    focusDom: 'ip',
  },
  {
    id: 'traceable',
    value: '100%',
    title: '关键结论溯源可复核',
    desc: '完整记录引文定位、资料日期与待核查缺口，拒绝黑盒生成。',
    tag: '全程审计 · 示例占位',
    deliverable: '交付 · 多法域审评与复核清单',
    ctaLabel: '查看注册法规方案',
    solutionId: 'regulatory-affairs',
    focusDom: 'reg',
  },
] as const;

const CASE_SHORT_LABELS = ['立项复核', '专利 FTO', '注册核查'] as const;

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function CaseEmblem({
  symbol,
}: {
  symbol: (typeof CASE_LOGOS)[number]['symbol'];
}) {
  const c1 = '#33D2CF';
  const c2 = '#A8A9FA';
  switch (symbol) {
    case 'helix':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6" aria-hidden="true">
          <path d="M8 4c0 6 12 6 12 10s-12 4-12 10" stroke={c1} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M20 4c0 6-12 6-12 10s12 4 12 10" stroke={c2} strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'orbit':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6" aria-hidden="true">
          <circle cx="14" cy="14" r="9.5" stroke={c1} strokeWidth="1.7" strokeDasharray="4 3" />
          <ellipse cx="14" cy="14" rx="11" ry="4.5" transform="rotate(-30 14 14)" stroke={c2} strokeWidth="1.7" />
          <circle cx="14" cy="14" r="2.6" fill={c1} />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6" aria-hidden="true">
          <path d="M14 3.5L22 6.8v6.5c0 5-3.4 9.3-8 11.2-4.6-1.9-8-6.2-8-11.2V6.8L14 3.5z" stroke={c2} strokeWidth="1.8" />
          <path d="M10.5 14l2.4 2.4 4.8-4.8" stroke={c1} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6" aria-hidden="true">
          <polygon points="14,3.5 24,20.5 4,20.5" stroke={c1} strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="14" y1="3.5" x2="14" y2="20.5" stroke={c2} strokeWidth="1.5" />
        </svg>
      );
    case 'pulse':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6" aria-hidden="true">
          <rect x="4" y="5" width="20" height="18" rx="3" stroke={c2} strokeWidth="1.7" />
          <path d="M6.5 14h4l2.2-4.5 3 9 2.2-4.5h3.6" stroke={c1} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'lattice':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="h-6 w-6" aria-hidden="true">
          <circle cx="7" cy="8" r="2.4" fill={c1} />
          <circle cx="21" cy="8" r="2.4" fill={c2} />
          <circle cx="14" cy="21" r="2.4" fill={c1} />
          <path d="M9 9.2l10 0M8.2 10l4.6 9M19.8 10l-4.6 9" stroke="#7DD3FC" strokeWidth="1.5" />
        </svg>
      );
  }
}

export default function HomePage({
  onNavigate,
  onNavigateSection,
  onOpenModal,
}: HomePageProps) {
  // 3-screen hero carousel state
  const [slideIdx, setSlideIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);

  // 3D Galaxy interactive & 6-screen storyboard state
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [manualFocusDom, setManualFocusDom] = useState<string | null>(null);
  const [pickAnchor, setPickAnchor] = useState<{ x: number; y: number } | null>(null);
  const [scope, setScope] = useState<'top' | 'all'>('top');
  const [flow, setFlow] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [zoomEnabled, setZoomEnabled] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [hoverTip, setHoverTip] = useState<GalaxyTooltip | null>(null);
  const [viewportSize, setViewportSize] = useState({ w: 1280, h: 800 });

  // Screen 3: Guided Typewriter Auto-Demo state (1:1 ChapterTrack #chapter-02)
  const [demoAutoPlay, setDemoAutoPlay] = useState(true);
  const [demoRoundIdx, setDemoRoundIdx] = useState(1);
  const [demoPhase, setDemoPhase] = useState<'typing' | 'paused' | 'deleting'>('typing');
  const [demoTypedText, setDemoTypedText] = useState('');
  const [reducedMotion, setReducedMotion] = useState(false);
  const guidedInputRef = useRef<HTMLInputElement | null>(null);
  const shouldFocusInputRef = useRef(false);

  // Screen 5: Case Study 3-tab dossier (1:1 ChapterTrack #chapter-04)
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Continuous storyboard scroll state [0..5] + tail fade [0..1]
  const [scrollMeta, setScrollMeta] = useState({
    sceneFloat: 0,
    nearestScene: 0,
    scrollY: 0,
    bottomFade: 0,
  });
  const [isContentBlurred, setIsContentBlurred] = useState(false);
  const [hideHeroDock, setHideHeroDock] = useState(false);

  const heroTitleRef = useRef<HTMLHeadingElement | null>(null);
  const screen1Ref = useRef<HTMLElement | null>(null);
  const screen2Ref = useRef<HTMLElement | null>(null);
  const screen2ContentRef = useRef<HTMLDivElement | null>(null);
  const screen3Ref = useRef<HTMLElement | null>(null);
  const screen3ContentRef = useRef<HTMLDivElement | null>(null);
  const screen4Ref = useRef<HTMLElement | null>(null);
  const screen4ContentRef = useRef<HTMLDivElement | null>(null);
  const screen5Ref = useRef<HTMLElement | null>(null);
  const screen5ContentRef = useRef<HTMLDivElement | null>(null);
  const screen6Ref = useRef<HTMLElement | null>(null);
  const controlsDockRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const nodePopupRef = useRef<HTMLDivElement | null>(null);

  const activeSlide = HERO_SLIDES[slideIdx];
  const activeGuidedRound = GUIDED_DEMO_ROUNDS[demoRoundIdx] ?? GUIDED_DEMO_ROUNDS[0];
  const showGuidedCards = !demoAutoPlay || demoPhase === 'paused';
  const activeCase = CASE_STUDIES[activeCaseIdx] ?? CASE_STUDIES[0];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Typewriter Auto-Demo state machine for Screen 3
  useEffect(() => {
    if (!demoAutoPlay) return;

    const currentRound = GUIDED_DEMO_ROUNDS[demoRoundIdx] ?? GUIDED_DEMO_ROUNDS[0];

    if (reducedMotion) {
      setDemoTypedText(currentRound.prompt);
      setDemoPhase('paused');
      return;
    }

    if (demoPhase === 'typing') {
      if (demoTypedText.length < currentRound.prompt.length) {
        const timer = window.setTimeout(() => {
          setDemoTypedText(currentRound.prompt.slice(0, demoTypedText.length + 1));
        }, 34);
        return () => window.clearTimeout(timer);
      }
      const timer = window.setTimeout(() => setDemoPhase('paused'), 120);
      return () => window.clearTimeout(timer);
    }

    if (demoPhase === 'paused') {
      const timer = window.setTimeout(() => setDemoPhase('deleting'), 2800);
      return () => window.clearTimeout(timer);
    }

    if (demoPhase === 'deleting') {
      if (demoTypedText.length > 0) {
        const timer = window.setTimeout(() => {
          setDemoTypedText((prev) => prev.slice(0, Math.max(0, prev.length - 1)));
        }, 16);
        return () => window.clearTimeout(timer);
      }
      const timer = window.setTimeout(() => {
        setDemoRoundIdx((prev) => (prev + 1) % GUIDED_DEMO_ROUNDS.length);
        setDemoPhase('typing');
      }, 240);
      return () => window.clearTimeout(timer);
    }
  }, [demoAutoPlay, demoRoundIdx, demoPhase, demoTypedText, reducedMotion]);

  const handleGuidedTabSelect = useCallback((idx: number) => {
    const round = GUIDED_DEMO_ROUNDS[idx] ?? GUIDED_DEMO_ROUNDS[0];
    setDemoAutoPlay(false);
    setDemoRoundIdx(idx);
    setDemoTypedText(round.prompt);
    setDemoPhase('paused');
  }, []);

  const handleGuidedInputTakeover = useCallback(() => {
    if (!demoAutoPlay) return;
    const round = GUIDED_DEMO_ROUNDS[demoRoundIdx] ?? GUIDED_DEMO_ROUNDS[0];
    shouldFocusInputRef.current = true;
    setDemoAutoPlay(false);
    setDemoPhase('paused');
    if (demoTypedText.trim().length < 4) {
      setDemoTypedText(round.prompt);
    }
  }, [demoAutoPlay, demoRoundIdx, demoTypedText]);

  useEffect(() => {
    if (!demoAutoPlay && shouldFocusInputRef.current) {
      shouldFocusInputRef.current = false;
      guidedInputRef.current?.focus();
    }
  }, [demoAutoPlay]);

  const handleResumeAutoDemo = useCallback(() => {
    setDemoRoundIdx(1);
    setDemoTypedText('');
    setDemoPhase('typing');
    setDemoAutoPlay(true);
  }, []);

  const handleDialogueSubmit = (e: FormEvent) => {
    e.preventDefault();
    onOpenModal({
      kind: 'luoshu',
      presetId: activeGuidedRound.presetId,
      customQuery: demoTypedText.trim() || activeGuidedRound.prompt,
    });
  };

  // Auto-advance 3-screen hero carousel (pauses while inspecting a clicked node/domain)
  useEffect(() => {
    if (carouselPaused || scrollMeta.nearestScene > 0 || selectedId || manualFocusDom) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [carouselPaused, scrollMeta.nearestScene, selectedId, manualFocusDom]);

  // Reset node popup/focus when switching hero banners so every banner shows panoramic view
  useEffect(() => {
    setSelectedId(null);
    setManualFocusDom(null);
    setPickAnchor(null);
  }, [slideIdx]);

  // Track viewport size for tooltip bounds
  useEffect(() => {
    const updateSize = () => {
      setViewportSize({ w: window.innerWidth, h: window.innerHeight });
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Forward wheel events over Screen 1 bottom 3D control dock when zoomEnabled is active
  useEffect(() => {
    const dock = controlsDockRef.current;
    if (!dock || !zoomEnabled || scrollMeta.nearestScene !== 0) return;
    const handleDockWheel = (e: WheelEvent) => {
      const canvas = stageRef.current?.querySelector('canvas');
      if (!canvas) return;
      e.preventDefault();
      canvas.dispatchEvent(
        new WheelEvent('wheel', {
          deltaX: e.deltaX,
          deltaY: e.deltaY,
          deltaZ: e.deltaZ,
          deltaMode: e.deltaMode,
          clientX: e.clientX,
          clientY: e.clientY,
          ctrlKey: e.ctrlKey,
          shiftKey: e.shiftKey,
          altKey: e.altKey,
          metaKey: e.metaKey,
        }),
      );
    };
    dock.addEventListener('wheel', handleDockWheel, { passive: false });
    return () => dock.removeEventListener('wheel', handleDockWheel);
  }, [zoomEnabled, scrollMeta.nearestScene]);

  // Scroll-driven 6-screen continuous storyboard keyframe tracking
  useEffect(() => {
    let rafId = 0;
    const computeScroll = () => {
      rafId = 0;
      const vh = window.innerHeight || 800;
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

      const refs = [
        screen1Ref.current,
        screen2Ref.current,
        screen3Ref.current,
        screen4Ref.current,
        screen5Ref.current,
        screen6Ref.current,
      ];

      const anchors = refs.map((el, idx) => {
        if (idx === 0) return 0;
        if (!el) return (idx / 5) * maxScroll;
        const rect = el.getBoundingClientRect();
        const docTop = rect.top + y;
        if (idx === 5) {
          return Math.min(maxScroll, Math.max(0, docTop - vh * 0.18));
        }
        return Math.max(0, docTop + rect.height * 0.5 - vh * 0.5);
      });

      for (let i = 1; i < anchors.length; i++) {
        if (anchors[i] <= anchors[i - 1]) anchors[i] = anchors[i - 1] + 100;
      }

      let sceneFloat = 0;
      if (y <= anchors[0]) {
        sceneFloat = 0;
      } else if (y >= anchors[5]) {
        sceneFloat = 5;
      } else {
        for (let i = 0; i < 5; i++) {
          if (y >= anchors[i] && y <= anchors[i + 1]) {
            const rawT = (y - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i]);
            const smoothT = rawT * rawT * (3 - 2 * rawT);
            sceneFloat = i + smoothT;
            break;
          }
        }
      }

      const bottomFade =
        y > anchors[5]
          ? Math.max(0, Math.min(1, (y - anchors[5]) / Math.max(120, maxScroll - anchors[5])))
          : 0;

      const titleRect = heroTitleRef.current?.getBoundingClientRect();
      setHideHeroDock(y > 20 && (titleRect ? titleRect.top <= 76 : true));

      setScrollMeta({
        sceneFloat,
        nearestScene: Math.round(sceneFloat),
        scrollY: y,
        bottomFade,
      });
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(computeScroll);
    };

    computeScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // aimed1214 background blur-on-settle / restore-on-scroll behavior (crisp on Hero & open 3D scroll handoff)
  useEffect(() => {
    let settleTimer = 0;
    let lastScrollY = window.scrollY;

    const isViewingContentSection = () => {
      const vh = window.innerHeight || 800;
      const inBox = (el: HTMLElement | null, topRatio: number, bottomRatio: number) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top <= vh * topRatio && r.bottom >= vh * bottomRatio;
      };
      if (inBox(screen2ContentRef.current, 0.56, 0.18)) return true;
      if (inBox(screen3ContentRef.current, 0.56, 0.28)) return true;
      if (inBox(screen4ContentRef.current, 0.44, 0.22)) return true;
      if (inBox(screen5ContentRef.current, 0.52, 0.22)) return true;
      if (screen6Ref.current && screen6Ref.current.getBoundingClientRect().top <= vh * 0.68) {
        return true;
      }
      return false;
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      if (Math.abs(currentY - lastScrollY) < 0.5) return;
      lastScrollY = currentY;

      window.clearTimeout(settleTimer);
      setIsContentBlurred(false);

      if (!isViewingContentSection()) {
        return;
      }

      settleTimer = window.setTimeout(() => {
        if (isViewingContentSection()) {
          setIsContentBlurred(true);
        }
      }, 250);
    };

    const onResize = () => {
      lastScrollY = window.scrollY;
      setIsContentBlurred(isViewingContentSection());
    };

    if (isViewingContentSection()) {
      settleTimer = window.setTimeout(() => {
        if (isViewingContentSection()) {
          setIsContentBlurred(true);
        }
      }, 250);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.clearTimeout(settleTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Derive interpolated storyboard camera & label policy for PharmaGalaxy3D
  const storyboardState = useMemo<GalaxyStoryboardState>(() => {
    const { sceneFloat, nearestScene, scrollY, bottomFade } = scrollMeta;
    const i0 = Math.max(0, Math.min(4, Math.floor(sceneFloat)));
    const i1 = Math.min(5, i0 + 1);
    const t = sceneFloat - i0;

    const p0 = STORYBOARD_POSES[i0];
    const p1 = STORYBOARD_POSES[i1];

    const isScreen3Workbench = nearestScene === 2 && sceneFloat < 2.38;

    // On Screen 6 + Footer, softly fade from 0.25 down toward 0.03 at the very bottom;
    // in Screen 3->4 handoff (图二), lift opacity back cleanly so the zoomed 3D stage is crisp.
    let baseOpacity = lerpNum(p0.globalOpacity, p1.globalOpacity, t);
    if (sceneFloat >= 2.38 && sceneFloat < 3.0) {
      baseOpacity = Math.max(baseOpacity, lerpNum(0.42, 1.0, (sceneFloat - 2.38) / 0.62));
    }
    const globalOpacity =
      nearestScene === 5 ? Math.max(0.03, baseOpacity * (1 - bottomFade * 0.88)) : baseOpacity;

    let highlightDoms: string[] | null = null;
    let labelMode: GalaxyStoryboardState['labelMode'] = 'screen1';
    const maxNodeLabels = 4;

    if (nearestScene === 0) {
      // All 3 banners show panoramic galaxy by default and restore to panoramic after hover or click-away
      highlightDoms = manualFocusDom ? [manualFocusDom] : null;
      labelMode = 'screen1';
    } else if (isScreen3Workbench) {
      highlightDoms = null;
      labelMode = 'none';
    } else if (nearestScene === 5) {
      highlightDoms = ['party'];
      labelMode = 'none';
    } else {
      // Screens 2 (图一), Screen 3->4 handoff (图二), Screen 4, Screen 5: show all labels like Screen 1
      highlightDoms = manualFocusDom ? [manualFocusDom] : null;
      labelMode = 'screen1';
    }

    const interactivePick = !isContentBlurred && !isScreen3Workbench && nearestScene !== 5;

    return {
      viewOffsetX: lerpNum(p0.viewOffsetX, p1.viewOffsetX, t),
      viewOffsetY: lerpNum(p0.viewOffsetY, p1.viewOffsetY, t),
      distScale: lerpNum(p0.distScale, p1.distScale, t),
      rotY: lerpNum(p0.rotY, p1.rotY, t),
      elevation: lerpNum(p0.elevation, p1.elevation, t),
      globalOpacity,
      highlightDoms,
      labelMode,
      maxNodeLabels,
      interactiveHero: nearestScene === 0 && scrollY < 28,
      interactivePick,
    };
  }, [scrollMeta, manualFocusDom, isContentBlurred]);

  const selectedNodeInfo = useMemo(() => {
    if (!selectedId || !ONTOLOGY_MODEL.byId[selectedId]) return null;
    const node = ONTOLOGY_MODEL.byId[selectedId];
    const dom = ONTOLOGY_MODEL.domOf[node.dom];
    const rels = ONTOLOGY_MODEL.links
      .filter((l) => l.f === node.id || l.t === node.id)
      .sort((a, b) => Number(a.p) - Number(b.p) || b.n - a.n)
      .slice(0, 4);
    return { node, dom, rels };
  }, [selectedId]);

  const handleResetView = () => {
    setSlideIdx(0);
    setSelectedId(null);
    setManualFocusDom(null);
    setPickAnchor(null);
    setResetSignal((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Click anywhere outside the node detail popup (and outside 3D canvas/controls) to restore full panoramic galaxy
  useEffect(() => {
    if (!selectedId && !manualFocusDom) return;
    let downPos: { x: number; y: number } | null = null;
    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!downPos) return;
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5;
      downPos = null;
      if (moved || e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (nodePopupRef.current?.contains(target)) return;
      if (stageRef.current?.contains(target)) return;
      if (controlsDockRef.current?.contains(target)) return;
      setSelectedId(null);
      setManualFocusDom(null);
      setPickAnchor(null);
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('pointerup', onPointerUp, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointerup', onPointerUp, true);
    };
  }, [selectedId, manualFocusDom]);

  const canInteract3D =
    !isContentBlurred &&
    !(scrollMeta.nearestScene === 2 && scrollMeta.sceneFloat < 2.38) &&
    scrollMeta.nearestScene !== 5;

  return (
    <div className="relative min-h-screen bg-[#0B192C]">
      {/* Fixed Background 3D Stage */}
      <div
        ref={stageRef}
        className={`fixed inset-0 z-0 ${canInteract3D ? '' : 'pointer-events-none'}`}
      >
        <div
          className="h-full w-full will-change-[filter,opacity]"
          style={{
            filter: isContentBlurred ? 'blur(7px)' : 'blur(0px)',
            opacity: isContentBlurred ? 0.52 : 1,
            transition: reducedMotion
              ? 'none'
              : 'filter 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease',
          }}
        >
          <PharmaGalaxy3D
            model={ONTOLOGY_MODEL}
            selectedId={selectedId}
            focusDom={manualFocusDom}
            scope={scope}
            flow={flow}
            autoRotate={autoRotate}
            zoomEnabled={zoomEnabled}
            resetSignal={resetSignal}
            viewOffsetX={-0.17}
            viewOffsetY={0.02}
            scaleFactor={1.38}
            flyOnFocus={false}
            storyboard={storyboardState}
            onPick={(id, anchor) => {
              setSelectedId(id);
              if (id) {
                if (anchor) setPickAnchor(anchor);
              } else {
                setManualFocusDom(null);
                setPickAnchor(null);
              }
            }}
            onFocusDom={(d, anchor) => {
              const nextDom = manualFocusDom === d ? null : d;
              setManualFocusDom(nextDom);
              if (nextDom) {
                const leadNode = ONTOLOGY_MODEL.domOf[nextDom]?.ns[0];
                setSelectedId(leadNode ? leadNode.id : null);
                if (anchor) setPickAnchor(anchor);
              } else {
                setSelectedId(null);
                setPickAnchor(null);
              }
            }}
            onHoverTip={setHoverTip}
          />
        </div>

        {canInteract3D && (
          <GalaxyTooltipCard
            tip={hoverTip && hoverTip.id === selectedId ? null : hoverTip}
            model={ONTOLOGY_MODEL}
            containerWidth={viewportSize.w}
            containerHeight={viewportSize.h}
          />
        )}
      </div>

      {/* Node Detail Popup anchored right below the clicked node/domain subject across all 3 banners, Screen 2 (图一), and Handoff (图二) */}
      {selectedNodeInfo && canInteract3D && (() => {
        const cardW = 288;
        const cardEstH = 310;
        const left = pickAnchor
          ? Math.max(16, Math.min(pickAnchor.x - cardW / 2, viewportSize.w - cardW - 16))
          : Math.max(16, viewportSize.w - cardW - 40);
        const preferredTop = pickAnchor ? pickAnchor.y + 12 : 96;
        const top =
          preferredTop + cardEstH <= viewportSize.h - 16
            ? Math.max(80, preferredTop)
            : Math.max(80, Math.min(preferredTop, viewportSize.h - cardEstH - 16));
        return (
          <div
            ref={nodePopupRef}
            style={{ left: `${left}px`, top: `${top}px` }}
            className="pointer-events-auto fixed z-30 w-72 rounded-xl border border-[#33D2CF]/35 bg-[#0B192C]/94 p-4 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: selectedNodeInfo.dom.c }}
                />
                <span>{selectedNodeInfo.dom.name}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(null);
                  setManualFocusDom(null);
                  setPickAnchor(null);
                }}
                className="cursor-pointer text-xs text-slate-400 hover:text-white"
              >
                清除
              </button>
            </div>
            <div className="mt-1.5 text-base font-bold text-white">
              {selectedNodeInfo.node.l}
            </div>
            <div className="font-mono-num text-[11px] text-slate-400">
              {selectedNodeInfo.node.id} ·{' '}
              {selectedNodeInfo.node.p
                ? '规划中'
                : `${fmt(selectedNodeInfo.node.n)} 个对象`}
            </div>
            <div className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5">
              {selectedNodeInfo.rels.map((r) => {
                const otherId = r.f === selectedNodeInfo.node.id ? r.t : r.f;
                const other = ONTOLOGY_MODEL.byId[otherId];
                return (
                  <button
                    key={r.k}
                    type="button"
                    onClick={() => setSelectedId(otherId)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded px-1.5 py-1 text-left text-xs text-slate-300 hover:bg-white/10 hover:text-white"
                  >
                    <span className="truncate">
                      {r.f === selectedNodeInfo.node.id ? '→' : '←'} {other?.l}（{r.l}）
                    </span>
                    <span className="font-mono-num shrink-0 text-[11px] text-[#33D2CF]">
                      {r.p ? '规划' : fmt(r.n)}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/ontology', { node: selectedNodeInfo.node.id })}
              className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#0B9E9B]/20 py-1.5 text-xs font-medium text-[#33D2CF] hover:bg-[#0B9E9B]/30"
            >
              <span>在三维星图工作台展开</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })()}

      {/* Foreground 6-Screen Content Flow */}
      <main className="pointer-events-none relative z-10">
        {/* ============================================================
            SCREEN 1: 首屏 3 张轮播 Banner（右置紧凑青紫 3D 星系）
            ============================================================ */}
        <section
          id="chapter-01"
          ref={screen1Ref}
          aria-label="第 1 屏：首屏轮播与三维本体星图"
          className="relative mx-auto flex min-h-[calc(100vh-68px)] max-w-7xl flex-col px-5 md:px-10 pb-8 pt-6"
        >
          <div className="my-auto grid w-full items-center gap-10 py-6 lg:grid-cols-12">
            {/* Left: Editorial Carousel Copy */}
            <div
              onMouseEnter={() => setCarouselPaused(true)}
              onMouseLeave={() => setCarouselPaused(false)}
              className="pointer-events-auto lg:col-span-5"
            >
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-5 bg-[#33D2CF]/70" aria-hidden="true" />
                <span className="text-xs font-medium tracking-wider text-[#33D2CF]">
                  {activeSlide.kicker}
                </span>
              </div>

              <h1
                ref={heroTitleRef}
                className="mt-4 text-balance text-3xl font-bold leading-[1.18] tracking-tight text-white drop-shadow-[0_2px_16px_rgba(11,25,44,0.9)] sm:text-4xl lg:text-[42px]"
              >
                {activeSlide.title}
                <span className="mt-1.5 block bg-gradient-to-r from-[#33D2CF] via-[#7CE7E5] to-[#A8A9FA] bg-clip-text text-transparent">
                  {activeSlide.highlight}
                </span>
              </h1>

              <p className="mt-4 max-w-md min-h-[68px] text-sm leading-relaxed text-slate-300 drop-shadow-[0_1px_10px_rgba(11,25,44,0.95)] sm:text-[15px]">
                {activeSlide.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenModal({ kind: 'demo', topic: activeSlide.kicker })}
                  className="aimed-press inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#33D2CF] px-5 py-2.5 text-sm font-semibold text-[#061322] transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#52E0DD]"
                >
                  <span>申请试用</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(activeSlide.ctaRoute as AppRoute)}
                  className="aimed-press cursor-pointer whitespace-nowrap rounded-lg border border-white/25 bg-[#0B192C]/45 px-5 py-2.5 text-sm font-medium text-slate-100 transition-[border-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#33D2CF]/60 hover:text-white"
                >
                  {activeSlide.ctaLabel}
                </button>
              </div>

              <div className="mt-8 flex max-w-md items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
                <div className="flex items-center gap-3 font-mono-num">
                  <span>
                    <strong className="text-white">{ONTOLOGY_MODEL.nodes.length}</strong> 类本体
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    <strong className="text-[#33D2CF]">{fmt(ONTOLOGY_MODEL.stat.objs)}</strong> 对象
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    <strong className="text-[#A8A9FA]">{fmt(ONTOLOGY_MODEL.stat.rels)}</strong> 关系
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="mr-1 font-mono text-[11px] text-slate-300 tabular-nums">
                    0{slideIdx + 1}/0{HERO_SLIDES.length}
                  </span>
                  {HERO_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      aria-label={`切换到第 ${idx + 1} 屏`}
                      className={`h-1.5 cursor-pointer rounded-full transition-[width,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        idx === slideIdx
                          ? 'w-5 bg-[#33D2CF]'
                          : 'w-1.5 bg-white/25 hover:bg-white/45'
                      }`}
                    />
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                    }
                    aria-label="上一屏"
                    className="ml-1 cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
                    aria-label="下一屏"
                    className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Open 3D Viewport Area */}
            <div className="hidden min-h-[420px] flex-col items-end justify-between lg:col-span-7 lg:flex" />
          </div>

          {/* Bottom Centered Compact 3D Controls (fades out cleanly once hero headline scrolls past top) */}
          <div
            ref={controlsDockRef}
            className={`mx-auto mt-6 flex w-fit flex-wrap items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#0B192C]/88 px-3 py-2 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              hideHeroDock
                ? 'pointer-events-none translate-y-2 opacity-0'
                : 'pointer-events-auto translate-y-0 opacity-100'
            }`}
          >
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                autoRotate
                  ? 'bg-[#0B9E9B]/25 text-[#33D2CF] ring-1 ring-[#33D2CF]/40'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Orbit className="h-3.5 w-3.5" />
              <span>自动旋转</span>
            </button>
            <button
              type="button"
              onClick={() => setFlow((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                flow
                  ? 'bg-[#5B57D9]/25 text-[#A8A9FA] ring-1 ring-[#A8A9FA]/40'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>光点流动</span>
            </button>
            <button
              type="button"
              onClick={() => setScope((s) => (s === 'top' ? 'all' : 'top'))}
              className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                scope === 'all'
                  ? 'bg-[#0B9E9B]/25 text-[#33D2CF] ring-1 ring-[#33D2CF]/40'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{scope === 'top' ? '最强 80 条' : '全部关系'}</span>
            </button>
            <button
              type="button"
              onClick={() => setZoomEnabled((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                zoomEnabled
                  ? 'bg-[#0B9E9B]/25 text-[#33D2CF] ring-1 ring-[#33D2CF]/40'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
              title="开启后可使用鼠标滚轮缩放三维星系"
            >
              {zoomEnabled ? <ZoomIn className="h-3.5 w-3.5" /> : <ZoomOut className="h-3.5 w-3.5" />}
              <span>{zoomEnabled ? '滚轮缩放: 开' : '滚轮缩放: 关'}</span>
            </button>
            <button
              type="button"
              onClick={handleResetView}
              className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>回到全景</span>
            </button>
          </div>
        </section>

        {/* ============================================================
            SCREEN 2: 产品核心功能与优势 · 4 列等宽醒目大数字展示
            （置于画面中下部，配合 3D 星系旋转 65° 分散至上下边缘零遮挡）
            ============================================================ */}
        <section
          id="chapter-capabilities"
          ref={screen2Ref}
          aria-label="第 2 屏：产品核心功能与优势"
          className="relative mx-auto flex min-h-[calc(100vh-68px)] max-w-7xl flex-col justify-center px-5 md:px-10 py-10 sm:py-14"
        >
          <div ref={screen2ContentRef} className="w-full space-y-6">
            <div className="pointer-events-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#33D2CF]">
                  <span
                    className="inline-block w-5 h-px bg-gradient-to-r from-[#33D2CF] to-[#A8A9FA]"
                    aria-hidden="true"
                  />
                  <span>产品核心功能与优势</span>
                </div>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  以原稿锚点与本体语义边界，重塑医药 AI 可信度
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onOpenModal({ kind: 'demo', topic: '产品核心能力演示' })}
                className="aimed-press glass-panel-subtle inline-flex cursor-pointer items-center gap-1.5 self-start sm:self-auto whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold text-[#33D2CF] transition-colors hover:text-white"
              >
                <span>申请试用</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* 1:1 aimed1214 解决方案 Asymmetric Diagonal Plates + Full-Bleed Action Footer */}
            <div className="pointer-events-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {CORE_CAPABILITY_METRICS.map((item) => (
                <article
                  key={item.id}
                  onMouseEnter={() => setManualFocusDom(item.focusDom)}
                  onMouseLeave={() => setManualFocusDom(null)}
                  className="aimed-solution-card group relative overflow-hidden glass-panel rounded-none rounded-tr-[28px] rounded-bl-[28px] flex flex-col justify-between"
                >
                  {/* Stepped Geometric Architectural Corner Motif */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 96 96"
                    className="pointer-events-none absolute top-0 right-0 w-20 h-20 text-[#A8A9FA]/[0.11] group-hover:text-[#A8A9FA]/[0.24] transition-colors"
                  >
                    <path d="M28 0H96V68L68 68L68 28L28 28Z" fill="currentColor" />
                  </svg>

                  <div className="relative z-10 p-6 sm:p-7 space-y-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-2xl sm:text-[26px] font-mono-num font-bold text-[#33D2CF] tabular-nums">
                        {item.value}
                      </span>
                      <span className="text-[11px] font-medium text-slate-300/80">
                        {item.tag}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-100/90 leading-relaxed">
                      {item.desc}
                    </p>

                    <div className="pt-2 text-xs text-slate-300 truncate">
                      {item.deliverable}
                    </div>
                  </div>

                  {/* Full-Bleed Interactive Footer Band */}
                  <button
                    type="button"
                    onClick={() =>
                      onOpenModal({ kind: 'solutions', itemId: item.solutionId })
                    }
                    className="aimed-solution-footer relative z-10 w-full px-6 sm:px-7 py-3.5 border-t border-white/12 flex items-center justify-between text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="aimed-solution-footer-fill pointer-events-none absolute inset-0"
                    />
                    <span className="relative z-10">{item.ctaLabel}</span>
                    <ArrowUpRight className="relative z-10 w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            SCREEN 3: AIMed 智能体（1:1 复刻 aimed1214 #chapter-02）
            （相机拉远压暗至 15% 并隐藏全部标签，纯深空微光背景）
            ============================================================ */}
        <section
          id="chapter-02"
          ref={screen3Ref}
          aria-label="第 3 屏：AIMed 智能体工作平台操作演示"
          className="relative mx-auto flex min-h-[calc(100vh-68px)] max-w-7xl items-center px-5 md:px-10 py-6 sm:py-8"
        >
          <div ref={screen3ContentRef} className="w-full space-y-4 sm:space-y-5">
            <div className="pointer-events-auto text-center">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
                AIMed{' '}
                <span className="bg-gradient-to-r from-[#33D2CF] to-[#A8A9FA] bg-clip-text text-transparent">
                  智能体
                </span>
              </h2>
              <p className="mt-2.5 text-xs sm:text-sm text-slate-200 max-w-3xl mx-auto leading-relaxed">
                AIMed 智能体以全量结构化的医药知识图谱为基础。您可以从任意药物、化合物、基因靶点或临床试验出发，穿透查阅关联的医药专利、学术文献、生物序列与生物活性数据，并随时回到原始出处核对。
              </p>
            </div>

            <div className="pointer-events-auto w-full glass-panel-strong rounded-3xl overflow-hidden">
              {/* Card Top Bar */}
              <div className="px-6 sm:px-8 py-3 bg-white/[0.04] border-b border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="inline-flex items-center gap-2 font-semibold text-[#33D2CF]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#A8A9FA]" aria-hidden="true" />
                  <span>AIMed 智能体</span>
                </span>

                <div className="flex items-center gap-4 text-xs text-slate-200">
                  {!demoAutoPlay && (
                    <button
                      type="button"
                      onClick={handleResumeAutoDemo}
                      className="aimed-press inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.06] border border-white/15 text-[#A7F3D0] hover:text-white hover:border-[#33D2CF]/50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>恢复自动演示</span>
                    </button>
                  )}
                  <span>
                    {demoAutoPlay ? '自动演示中 · 预设问题' : '引导式体验 · 示例数据'}
                  </span>
                </div>
              </div>

              {/* Split Bento Console */}
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Research Mode Sidebar */}
                <aside
                  aria-label="智能体研究模式切换"
                  className="lg:col-span-4 xl:col-span-3 bg-[#061426]/70 p-4 sm:p-5 flex flex-col justify-between gap-4 border-b lg:border-b-0 lg:border-r border-white/10"
                >
                  <div className="space-y-3">
                    <div className="px-2 flex items-center justify-between text-xs font-medium text-[#A8A9FA]">
                      <span>选择一个研究模式</span>
                      <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                        0{demoRoundIdx + 1}/0{GUIDED_DEMO_ROUNDS.length}
                      </span>
                    </div>

                    <div
                      role="tablist"
                      aria-label="智能体能力模式"
                      className="space-y-1.5"
                    >
                      {GUIDED_DEMO_ROUNDS.map((round, idx) => {
                        const isSelected = idx === demoRoundIdx;
                        return (
                          <button
                            key={round.id}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            onClick={() => handleGuidedTabSelect(idx)}
                            className={`aimed-press w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-[color,background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center justify-between gap-2 cursor-pointer whitespace-nowrap shrink-0 border ${
                              isSelected
                                ? 'bg-[#0B192C]/95 text-white border-[#33D2CF]/60 shadow-[0_8px_24px_-12px_rgba(51,210,207,0.48)]'
                                : 'text-slate-300 hover:text-white hover:bg-white/[0.06] border-transparent'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 truncate">
                              <span
                                className={`text-[11px] font-mono tabular-nums ${
                                  isSelected ? 'text-[#33D2CF]' : 'text-slate-400'
                                }`}
                              >
                                0{idx + 1}
                              </span>
                              <span className="truncate">{round.sidebarLabel}</span>
                            </span>
                            {isSelected && (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-[#33D2CF] shrink-0"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <p className="pt-3 border-t border-white/10 text-xs text-slate-300 leading-relaxed">
                    {demoAutoPlay
                      ? '正在自动循环演示核心检索场景；点击左侧模式或右侧输入框即可接管体验。'
                      : '已切换为手动交互模式；可编辑提问内容或直接进入工作台核对完整出处。'}
                  </p>
                </aside>

                {/* Right Dynamic Demonstration Workspace */}
                <div className="lg:col-span-8 xl:col-span-9 p-5 sm:p-6 lg:p-7 flex flex-col justify-between gap-4 bg-[#071629]/45">
                  <form
                    onSubmit={handleDialogueSubmit}
                    className="bg-[#05101E]/90 border border-[#33D2CF]/25 focus-within:border-[#33D2CF]/70 rounded-2xl px-4 sm:px-5 py-2.5 sm:py-3 flex items-center justify-between gap-4 shadow-[inset_0_2px_16px_rgba(2,6,14,0.72)] transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <label htmlFor="luoshu-query-input" className="sr-only">
                        输入或查看医药研发问题
                      </label>

                      {demoAutoPlay ? (
                        <div
                          role="textbox"
                          tabIndex={0}
                          aria-label="医药研究问题自动演示框，点击可手动输入"
                          onClick={handleGuidedInputTakeover}
                          onFocus={handleGuidedInputTakeover}
                          className="min-h-[28px] flex items-center text-sm sm:text-base font-medium text-white leading-relaxed cursor-text"
                        >
                          <span>
                            {demoTypedText}
                            <span
                              aria-hidden="true"
                              className="inline-block w-[2px] h-[1.15em] bg-[#33D2CF] align-middle ml-0.5 animate-pulse"
                            />
                          </span>
                        </div>
                      ) : (
                        <input
                          ref={guidedInputRef}
                          id="luoshu-query-input"
                          type="text"
                          value={demoTypedText}
                          onChange={(e) => setDemoTypedText(e.target.value)}
                          placeholder="输入您的医药研究问题，例如：对比同靶点创新药中美欧上市批准条件或专利到期时间..."
                          className="w-full text-sm sm:text-base font-medium text-white placeholder:text-slate-400 bg-transparent focus:outline-none leading-relaxed"
                        />
                      )}
                    </div>

                    <button
                      type="submit"
                      aria-label="查看完整示例结果"
                      className="aimed-press w-10 h-10 rounded-full bg-gradient-to-r from-[#A7F3D0] to-[#33D2CF] hover:from-[#BDF7DD] hover:to-[#51D1D1] text-[#06182C] flex items-center justify-center shrink-0 transition-colors shadow-[0_6px_18px_-4px_rgba(51,210,207,0.45)] cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>

                  {/* Two-Column Dark Frosted Glass Evidence & Verification Cards */}
                  <div
                    className={`grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch min-h-[188px] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      showGuidedCards
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-1.5 pointer-events-none'
                    }`}
                  >
                    <div className="bg-[#091D34]/78 border border-white/12 hover:border-[#33D2CF]/50 rounded-2xl overflow-hidden flex flex-col transition-colors">
                      <div
                        aria-hidden="true"
                        className="h-[2px] bg-gradient-to-r from-[#33D2CF] to-[#5B57D9]"
                      />
                      <div className="p-4 sm:p-5 space-y-2.5 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#A7F3D0]">
                              {activeGuidedRound.leftCard.title}
                            </span>
                            <span className="text-[11px] font-mono text-slate-300 tabular-nums">
                              {activeGuidedRound.leftCard.meta}
                            </span>
                          </div>
                          <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                            {activeGuidedRound.leftCard.summary}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-white/10 space-y-1">
                          {activeGuidedRound.leftCard.items.map((item) => (
                            <div
                              key={item.code}
                              className="flex items-center justify-between gap-3 text-xs"
                            >
                              <span className="font-mono font-semibold text-white tabular-nums truncate">
                                {item.code}
                              </span>
                              <span className="text-slate-300 truncate">{item.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#091D34]/78 border border-white/12 hover:border-[#A8A9FA]/50 rounded-2xl overflow-hidden flex flex-col transition-colors">
                      <div
                        aria-hidden="true"
                        className="h-[2px] bg-gradient-to-r from-[#5B57D9] to-[#A8A9FA]"
                      />
                      <div className="p-4 sm:p-5 space-y-2.5 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#D8D8FF]">
                              {activeGuidedRound.rightCard.title}
                            </span>
                            <span className="text-[11px] font-mono text-slate-300">
                              {activeGuidedRound.rightCard.meta}
                            </span>
                          </div>
                          <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
                            {activeGuidedRound.rightCard.summary}
                          </p>
                        </div>

                        <ul className="pt-2.5 border-t border-white/10 space-y-1 text-xs text-slate-200 leading-relaxed">
                          {activeGuidedRound.rightCard.items.map((line) => (
                            <li key={line} className="flex items-start gap-2">
                              <span className="text-[#33D2CF] font-bold" aria-hidden="true">
                                ·
                              </span>
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Card Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal({
                          kind: 'luoshu',
                          presetId: activeGuidedRound.presetId,
                          customQuery: demoTypedText.trim() || activeGuidedRound.prompt,
                        })
                      }
                      className="aimed-press inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#A7F3D0] to-[#33D2CF] hover:from-[#BDF7DD] hover:to-[#51D1D1] text-[#06182C] text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>立即开始体验</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onOpenModal({
                          kind: 'demo',
                          topic: activeGuidedRound.sidebarLabel,
                        })
                      }
                      className="text-xs sm:text-sm font-medium text-slate-200 hover:text-[#33D2CF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      预约实机演示 / 申请试用 →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SCREEN 4: 数据底座（1:1 复刻 aimed1214 #chapter-05 4×2 网格大卡片）
            （左 32% 留白展示 3D 青紫轨道星团特写 + 右侧 4×2 磨砂大卡片）
            ============================================================ */}
        <section
          id="chapter-05"
          ref={screen4Ref}
          aria-label="第 4 屏：医药与可信机制及 AIMed 数据底座"
          className="relative mx-auto flex min-h-screen max-w-7xl items-center px-5 md:px-10 py-20"
        >
          {/* Full max-w-7xl width matching Screen 2 & Screen 3; external header matching 应用示例 */}
          <div ref={screen4ContentRef} className="w-full space-y-6">
            <div className="pointer-events-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#33D2CF]">
                  <span
                    className="inline-block w-5 h-px bg-gradient-to-r from-[#33D2CF] to-[#A8A9FA]"
                    aria-hidden="true"
                  />
                  <span>医药与可信机制 · AIMed 数据底座</span>
                </div>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  从一个产品查到相关研究记录
                </h2>
              </div>

              <p className="text-xs sm:text-sm text-slate-200 max-w-md leading-relaxed">
                覆盖 8 大结构化医药核心数据库与亿级跨库关联，每项指标均可核对统计口径与原始出处。
              </p>
            </div>

            {/* Distinct Form: Single Unified Architectural Matrix Ledger Divided by 1px Hairlines */}
            <div className="pointer-events-auto glass-panel-strong rounded-2xl overflow-hidden">
              {/* 4x2 Hairline-Separated Matrix Ledger Matching AIMed Data Base */}
              <div className="grid grid-cols-2 lg:grid-cols-4 bg-white/[0.02]">
                {DATA_METRICS.map((metric, idx) => (
                  <button
                    key={metric.id}
                    type="button"
                    onMouseEnter={() => setManualFocusDom(metric.focusDom ?? null)}
                    onMouseLeave={() => setManualFocusDom(null)}
                    onClick={() => onOpenModal({ kind: 'data' })}
                    className={`text-left p-6 sm:p-8 hover:bg-[#A8A9FA]/[0.08] transition-colors cursor-pointer flex flex-col justify-between gap-2 border-white/12 ${
                      idx < 4 ? 'border-b' : ''
                    } ${idx < 6 ? 'lg:border-b-0' : ''} ${
                      idx < 4 ? 'lg:border-b' : ''
                    } ${idx % 2 === 0 ? 'border-r' : ''} ${
                      idx % 4 !== 3 ? 'lg:border-r' : 'lg:border-r-0'
                    }`}
                  >
                    <div className="font-mono-num text-3xl sm:text-4xl font-bold tracking-tight text-[#33D2CF] tabular-nums leading-tight">
                      {metric.value}
                    </div>
                    <div className="text-sm sm:text-base font-semibold text-white">
                      {metric.label}
                    </div>
                    <p className="text-xs text-slate-300/90 leading-relaxed">
                      {DATA_ITEM_SUBS[metric.id]}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-200/85 leading-relaxed">
                来源为 AIMed 2026 年 11 月产品介绍，统计范围为医药领域结构化对象及关系，数字采用公司统计口径。
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#33D2CF]">
                  <span className="h-2 w-2 rounded-full bg-[#33D2CF]" />
                  化合物 / 药物 / 生物大分子
                </span>
                <span className="text-slate-500">×</span>
                <span className="inline-flex items-center gap-1.5 text-[#A8A9FA]">
                  <span className="h-2 w-2 rounded-full bg-[#A8A9FA]" />
                  基因 / 蛋白 / 专利 / 临床
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SCREEN 5: 应用场景 / 应用示例（1:1 复刻 aimed1214 #chapter-04）
            （相机抬升至右上方 68%，卡片置于中下部偏左，形成对角线避让构图）
            ============================================================ */}
        <section
          id="chapter-04"
          ref={screen5Ref}
          aria-label="第 5 屏：应用场景与证据复核示例"
          className="relative mx-auto flex min-h-screen max-w-7xl items-center px-5 md:px-10 py-20"
        >
          <div ref={screen5ContentRef} className="w-full space-y-6">
            <div className="pointer-events-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#33D2CF]">
                  <span
                    className="inline-block w-5 h-px bg-gradient-to-r from-[#33D2CF] to-[#A8A9FA]"
                    aria-hidden="true"
                  />
                  <span>应用示例</span>
                </div>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  真实医药场景中的证据复核路径
                </h2>
              </div>

              <div
                className="glass-panel-subtle p-1.5 rounded-xl inline-flex items-center gap-1 self-start sm:self-auto"
                role="tablist"
                aria-label="切换应用示例"
              >
                {CASE_STUDIES.map((cs, idx) => {
                  const selected = idx === activeCaseIdx;
                  return (
                    <button
                      key={cs.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveCaseIdx(idx)}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-gradient-to-r from-[#33D2CF] to-[#A8A9FA] text-[#06182C] font-semibold'
                          : 'text-slate-100 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <span className="font-mono tabular-nums mr-1.5">0{idx + 1}</span>
                      <span>{CASE_SHORT_LABELS[idx] ?? '示例'}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pointer-events-auto glass-panel-strong rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[340px] lg:min-h-[420px] bg-[#061222]">
                {!activeCase.imageUrl || failedImages[activeCase.id] ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0F2744] to-[#08172B]">
                    <FileSpreadsheet className="w-10 h-10 text-[#33D2CF] mb-3" />
                    <div className="text-sm font-semibold text-white">
                      {activeCase.eyebrow}
                    </div>
                    <p className="mt-1 text-xs text-slate-200 max-w-xs">
                      {activeCase.imageAlt}
                    </p>
                  </div>
                ) : (
                  <img
                    key={activeCase.id}
                    src={activeCase.imageUrl}
                    alt={activeCase.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [activeCase.id]: true,
                      }))
                    }
                    className="w-full h-full object-cover"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#05101F]/90 via-[#05101F]/30 to-transparent"
                />
                <div className="absolute bottom-5 left-6 right-6 text-xs sm:text-sm font-semibold text-[#B4B2FF]">
                  {activeCase.eyebrow}
                </div>
              </div>

              <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-7">
                <div className="space-y-4">
                  <h3 className="text-xl sm:text-2xl lg:text-[26px] font-bold text-white leading-snug [text-wrap:balance]">
                    {activeCase.title}
                  </h3>
                  <p className="text-sm text-slate-100/95 leading-relaxed">
                    {activeCase.summary}
                  </p>

                  <div className="pt-5 border-t border-white/15 space-y-3">
                    <div className="text-xs font-semibold text-[#33D2CF]">
                      复核结论要点
                    </div>
                    <ul className="space-y-2.5 text-sm text-slate-100 leading-relaxed">
                      {activeCase.keyFindings.map((finding) => (
                        <li key={finding} className="flex items-start gap-2.5">
                          <span className="text-[#A8A9FA] font-bold" aria-hidden="true">
                            ·
                          </span>
                          <span>{finding}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenModal({ kind: 'case', itemId: activeCase.id })}
                    className="aimed-press inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#33D2CF] to-[#0B9E9B] hover:from-[#5CE0DD] hover:to-[#33D2CF] text-[#06182C] text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{activeCase.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <span className="text-xs text-slate-300">
                    含完整溯源步骤与原始登记编号清单
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SCREEN 6: 合作伙伴横向无限滚动 Marquee + 1:1 底部转化区与页脚
            （相机全景俯瞰并柔和降至 25% 后随滚动平滑渐隐至 #0B192C）
            ============================================================ */}
        <section
          id="chapter-07"
          ref={screen6Ref}
          aria-label="第 6 屏：合作生态与页脚"
          className="relative w-full pt-20"
        >
          <div className="mx-auto max-w-7xl px-5 md:px-10 pb-12 space-y-6">
            <div className="pointer-events-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#33D2CF]">
                  <span
                    className="inline-block w-5 h-px bg-gradient-to-r from-[#33D2CF] to-[#A8A9FA]"
                    aria-hidden="true"
                  />
                  <span>合作生态 · 人与机构网络</span>
                </div>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  服务创新药企、临床研究机构与生命科学产业基金
                </h2>
              </div>

              <div className="glass-panel-subtle px-4 py-2 rounded-xl self-start sm:self-auto font-mono-num text-xs text-slate-200 whitespace-nowrap">
                12,064 家医药企业 · 12,086 家科研机构深度对齐
              </div>
            </div>

            {/* Horizontal Infinite Marquee (No Outer Border, Visible Placeholder Surface) */}
            <div className="pointer-events-auto aimed-marquee-viewport overflow-hidden py-2">
              <div className="aimed-marquee-track gap-4">
                {[...CASE_LOGOS, ...CASE_LOGOS].map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="group flex w-72 shrink-0 items-center gap-4 rounded-xl border border-white/15 bg-[#0F2442]/85 px-5 py-4 transition-[border-color,background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[#33D2CF]/50 hover:bg-[#142D52]"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#33D2CF]/35 bg-gradient-to-br from-[#33D2CF]/20 to-[#5B57D9]/25">
                      <CaseEmblem symbol={item.symbol} />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-white">
                        {item.name}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-slate-300">
                        {item.sector}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <AimedFooter
            onNavigateSection={onNavigateSection}
            onOpenModal={onOpenModal}
            showConversionRibbon={true}
            transparentBackdrop={true}
          />
        </section>
      </main>
    </div>
  );
}
