import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  AudioLines,
  Download,
  FileCode2,
  FileSpreadsheet,
  Mail,
  Megaphone,
  Menu,
  Network,
  Sparkles,
  X,
} from "lucide-react";
import { BlockMath } from "react-katex";

type NavItem = { label: string; href: string };

const navItems: NavItem[] = [
  { label: "Overview", href: "#overview" },
  { label: "Dataset", href: "#dataset" },
  { label: "Evaluation", href: "#evaluation" },
  { label: "Resources", href: "#resources" },
  { label: "Timeline", href: "#timeline" },
  { label: "Organizers", href: "#organizers" },
];

const timelineItems = [
  { date: "Sep. 1, 2026", dateTime: "2026-09-01", event: "Challenge website and registration open" },
  { date: "Sep. 10, 2026", dateTime: "2026-09-10", event: "Training/development simulation data released" },
  { date: "Sep. 24, 2026", dateTime: "2026-09-24", event: "Real development data and baselines released" },
  { date: "Dec. 10, 2026", dateTime: "2026-12-10", event: "Real evaluation data released" },
  { date: "Dec. 24, 2026", dateTime: "2026-12-24", event: "Submission deadline" },
  { date: "Dec. 31, 2026", dateTime: "2026-12-31", event: "Results released" },
  { date: "Jan. 7, 2027", dateTime: "2027-01-07", event: "Two-page papers due (by invitation)" },
  { date: "Jan. 21, 2027", dateTime: "2027-01-21", event: "Two-page paper acceptance notification" },
  { date: "Jan. 28, 2027", dateTime: "2027-01-28", event: "Camera-ready two-page papers due" },
  { date: "May 16-21, 2027", dateTime: "2027-05-16", endDate: "2027-05-21", event: "RMS-AQA challenge session at ICASSP 2027, Toronto, Canada" },
] as const;

const committeeMembers = [
  { name: "Qing Wang", affiliation: "University of Science and Technology of China, China" },
  { name: "Peihao Chen", affiliation: "University of Science and Technology of China, China" },
  { name: "Hengyi Hong", affiliation: "University of Science and Technology of China, China" },
  { name: "Jun Du", affiliation: "University of Science and Technology of China, China" },
  { name: "Lichun Fan", affiliation: "Independent Researcher" },
  { name: "Hang Su", affiliation: "Independent Researcher" },
  { name: "Jian Luan", affiliation: "Independent Researcher" },
  { name: "Yufeng Hao", affiliation: "DataoceanAI, China" },
  { name: "Yujie Jian", affiliation: "DataoceanAI, China" },
  { name: "Ke Li", affiliation: "DataoceanAI, China" },
  { name: "Zhifeng Kong", affiliation: "NVIDIA, USA" },
  { name: "Chao-Han Huck Yang", affiliation: "work done in NVIDIA, USA" },
  { name: "Mengyao Zhu", affiliation: "Soochow University, China" },
  { name: "Shichao Hu", affiliation: "Soochow University, China" },
] as const;

type TaskVisual = "counting" | "detection" | "temporal" | "location" | "spatial" | "action";

const categories: Array<{
  title: string;
  description: string;
  question: string;
  answer: string;
  visual: TaskVisual;
  group: "temporal" | "spatial";
  index: string;
}> = [
  {
    title: "Sound Counting",
    description: "Count sound events, distinct sound types, repeated occurrences, or the maximum number of sounds active at the same time.",
    question: "From the audio alone, what is the maximum number of overlapping sounds?",
    answer: "The maximum overlap is 3 simultaneous sounds, with air conditioner, television, and toy train active from 2.0 s to 3.0 s.",
    visual: "counting",
    group: "temporal",
    index: "01",
  },
  {
    title: "Temporal Detection",
    description: "Detect when a sound starts, when it ends, and how long it remains active within the 10-second clip.",
    question: "From what you hear, what time span does the sound of the object impact cover?",
    answer: "The sound of the object impact is active from 4.3 s to 4.8 s.",
    visual: "detection",
    group: "temporal",
    index: "02",
  },
  {
    title: "Temporal Relation",
    description: "Determine whether two sounds occur before, after, during, or overlapping with one another.",
    question: "Does the sound of the object falling happen during the train sound?",
    answer: "Based on the timing, the time span of the train sound fully contains the full duration of the sound of the object falling.",
    visual: "temporal",
    group: "temporal",
    index: "03",
  },
  {
    title: "Spatial Location",
    description: "Assign one sound source to one of eight discrete directions relative to the robot.",
    question: "From which direction relative to the robot does the sound of the television originate?",
    answer: "The sound of the television originates from the rear-left of the robot.",
    visual: "location",
    group: "spatial",
    index: "04",
  },
  {
    title: "Spatial Relation",
    description: "Compare the relative distance of one sound source with another sound source.",
    question: "Between the furniture movement and the train wheel squeal, which sound is further from the listener?",
    answer: "The farther source is the source for furniture movement, about 4.5 m from the listener.",
    visual: "spatial",
    group: "spatial",
    index: "05",
  },
  {
    title: "Action Prediction",
    description: "Predict the robot's safest next action after detecting and locating a sound event.",
    question: "After detecting the object impact, what should the embodied home assistant do next?",
    answer: "For this clip, the embodied assistant should safely observe the front area, notify the homeowner, and record the scene after detecting the object impact.",
    visual: "action",
    group: "spatial",
    index: "06",
  },
];

const groundedStage2Formula = String.raw`A_{\text{GS2}} = \frac{1}{N} \sum_{i=1}^{N} \mathbf{1}\left[\hat{y}_{\text{S1}}^{(i)} = y_{\text{S1}}^{(i)} \land \hat{y}_{\text{S2}}^{(i)} = y_{\text{S2}}^{(i)}\right]`;

function RmsaqaMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <span className="brand-ring brand-ring--outer" />
      <span className="brand-ring brand-ring--inner" />
      <span className="brand-core" />
    </span>
  );
}

function TaskDiagram({ kind, title }: { kind: TaskVisual; title: string }) {
  const commonProps = {
    className: "task-diagram",
    viewBox: "0 0 320 122",
    role: "img" as const,
    "aria-label": `${title} example diagram`,
  };

  if (kind === "counting") {
    return (
      <svg {...commonProps}>
        <title>Three overlapping sounds on a ten-second timeline</title>
        <text className="diagram-label" x="8" y="25">Air conditioner</text>
        <text className="diagram-label" x="8" y="58">Television</text>
        <text className="diagram-label" x="8" y="91">Toy train</text>
        <rect className="diagram-bar" x="122" y="14" width="78" height="12" rx="6" />
        <rect className="diagram-bar" x="232" y="14" width="72" height="12" rx="6" />
        <rect className="diagram-bar" x="96" y="47" width="208" height="12" rx="6" />
        <rect className="diagram-bar" x="152" y="80" width="112" height="12" rx="6" />
        <line className="diagram-highlight diagram-dash" x1="176" y1="7" x2="176" y2="101" />
        <text className="diagram-accent-label" x="176" y="116" textAnchor="middle">3 simultaneous</text>
      </svg>
    );
  }

  if (kind === "detection") {
    return (
      <svg {...commonProps}>
        <title>Onset, offset, and duration of an object-impact sound</title>
        <text className="diagram-label" x="8" y="53">Impact sound</text>
        <line className="diagram-axis" x1="104" y1="60" x2="306" y2="60" />
        {[104, 144, 184, 224, 264, 306].map((x, index) => (
          <g key={x}>
            <line className="diagram-tick" x1={x} y1="55" x2={x} y2="66" />
            <text className="diagram-tick-label" x={x - 5} y="82">{index * 2}</text>
          </g>
        ))}
        <rect className="diagram-highlight" x="191" y="49" width="10" height="22" rx="5" />
        <line className="diagram-highlight diagram-dash" x1="191" y1="29" x2="191" y2="73" />
        <line className="diagram-highlight diagram-dash" x1="201" y1="29" x2="201" y2="73" />
        <text className="diagram-strong-label" x="187" y="24" textAnchor="end">onset 4.3 s</text>
        <text className="diagram-strong-label" x="205" y="24" textAnchor="start">offset 4.8 s</text>
        <text className="diagram-accent-label" x="196" y="108" textAnchor="middle">duration 0.5 s</text>
      </svg>
    );
  }

  if (kind === "temporal") {
    return (
      <svg {...commonProps}>
        <title>Sound of an object falling contained within the train sound</title>
        <text className="diagram-label" x="8" y="38">Train sound</text>
        <text className="diagram-label" x="8" y="83">Falling sound</text>
        <line className="diagram-axis" x1="105" y1="99" x2="306" y2="99" />
        <rect className="diagram-bar" x="130" y="25" width="138" height="14" rx="7" />
        <rect className="diagram-highlight" x="191" y="70" width="18" height="18" rx="5" />
        <line className="diagram-dash diagram-highlight" x1="191" y1="48" x2="191" y2="70" />
        <line className="diagram-dash diagram-highlight" x1="209" y1="48" x2="209" y2="70" />
        <text className="diagram-accent-label" x="218" y="84">contained within</text>
        <text className="diagram-tick-label" x="102" y="116">0 s</text>
        <text className="diagram-tick-label" x="292" y="116">10 s</text>
      </svg>
    );
  }

  if (kind === "location") {
    return (
      <svg {...commonProps}>
        <title>Television sound originating to the rear-left of the robot</title>
        <circle className="diagram-orbit" cx="160" cy="61" r="43" />
        <line className="diagram-axis" x1="160" y1="13" x2="160" y2="109" />
        <line className="diagram-axis" x1="112" y1="61" x2="208" y2="61" />
        <path className="diagram-sector" d="M160 61 L116 61 A43 43 0 0 0 129 92 Z" />
        <circle className="diagram-highlight" cx="134" cy="86" r="6" />
        <circle className="diagram-robot" cx="160" cy="61" r="19" />
        <text className="diagram-robot-label" x="160" y="65" textAnchor="middle">Robot</text>
        <path className="diagram-facing" d="M160 14 L156 21 H164 Z" />
        <text className="diagram-accent-label" x="82" y="104">rear-left · TV sound</text>
        <text className="diagram-tick-label" x="149" y="10">front</text>
        <text className="diagram-tick-label" x="149" y="120">rear</text>
        <text className="diagram-tick-label" x="87" y="65">left</text>
        <text className="diagram-tick-label" x="216" y="65">right</text>
      </svg>
    );
  }

  if (kind === "spatial") {
    return (
      <svg {...commonProps}>
        <title>Furniture movement is farther from the listener than the train wheel squeal, at about 4.5 metres</title>
        <line className="diagram-axis" x1="59" y1="63" x2="296" y2="63" />
        <line className="diagram-source diagram-dash" x1="59" y1="39" x2="148" y2="39" />
        <line className="diagram-highlight diagram-dash" x1="59" y1="15" x2="276" y2="15" />
        <line className="diagram-tick" x1="148" y1="35" x2="148" y2="54" />
        <line className="diagram-tick" x1="276" y1="11" x2="276" y2="54" />
        <circle className="diagram-robot" cx="43" cy="63" r="17" />
        <text className="diagram-robot-label" x="43" y="67" textAnchor="middle">L</text>
        <rect className="diagram-source" x="137" y="54" width="22" height="18" rx="5" />
        <rect className="diagram-highlight" x="264" y="52" width="24" height="22" rx="6" />
        <text className="diagram-strong-label" x="103" y="34" textAnchor="middle">closer</text>
        <text className="diagram-accent-label" x="168" y="11" textAnchor="middle">4.5 m · farther</text>
        <text className="diagram-label" x="43" y="94" textAnchor="middle">Listener</text>
        <text className="diagram-label" x="148" y="91" textAnchor="middle">Train wheel</text>
        <text className="diagram-label" x="148" y="104" textAnchor="middle">squeal</text>
        <text className="diagram-accent-label" x="276" y="91" textAnchor="middle">Furniture</text>
        <text className="diagram-accent-label" x="276" y="104" textAnchor="middle">movement</text>
      </svg>
    );
  }

  return (
    <svg {...commonProps}>
      <title>Three-stage safe action sequence</title>
      <circle className="diagram-action-node" cx="55" cy="51" r="24" />
      <circle className="diagram-action-node" cx="160" cy="51" r="24" />
      <circle className="diagram-action-node" cx="265" cy="51" r="24" />
      <path className="diagram-relation-arrow" d="M82 51 H128" />
      <path className="diagram-relation-arrow" d="M187 51 H233" />
      <path className="diagram-icon" d="M45 51 C49 43 61 43 65 51 C61 59 49 59 45 51 Z M55 47 A4 4 0 1 0 55 55 A4 4 0 1 0 55 47" />
      <path className="diagram-icon" d="M151 58 V45 L160 38 L169 45 V58 M155 58 V50 H165 V58" />
      <path className="diagram-icon" d="M257 59 H273 M260 59 V48 A5 5 0 0 1 270 48 V59 M258 45 C261 38 269 35 275 39" />
      <text className="diagram-action-label" x="31" y="93">Localize</text>
      <text className="diagram-action-label" x="136" y="93">Observe</text>
      <text className="diagram-action-label diagram-action-label--accent" x="239" y="93">Notify</text>
      <text className="diagram-action-caption" x="86" y="117">safe, context-aware response</text>
    </svg>
  );
}

function AudioField() {
  return (
    <div className="audio-field" aria-hidden="true">
      <svg className="audio-field__svg" viewBox="70 70 480 480" fill="none">
        <defs>
          <radialGradient id="sphereFill" cx="0" cy="0" r="1" gradientTransform="translate(310 310) rotate(90) scale(235)">
            <stop offset="0" stopColor="#58E3C3" stopOpacity=".15" />
            <stop offset=".6" stopColor="#4D87FF" stopOpacity=".08" />
            <stop offset="1" stopColor="#081321" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ringStroke" x1="95" y1="102" x2="535" y2="529">
            <stop stopColor="#58E3C3" stopOpacity=".85" />
            <stop offset=".55" stopColor="#7CA8FF" stopOpacity=".28" />
            <stop offset="1" stopColor="#F0C96A" stopOpacity=".65" />
          </linearGradient>
          <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle cx="310" cy="310" r="240" fill="url(#sphereFill)" />
        <circle cx="310" cy="310" r="229" stroke="url(#ringStroke)" strokeWidth="1.4" />
        <ellipse cx="310" cy="310" rx="229" ry="92" stroke="#8FB7FF" strokeOpacity=".32" />
        <ellipse cx="310" cy="310" rx="229" ry="154" stroke="#8FB7FF" strokeOpacity=".18" />
        <ellipse cx="310" cy="310" rx="92" ry="229" stroke="#58E3C3" strokeOpacity=".32" />
        <ellipse cx="310" cy="310" rx="154" ry="229" stroke="#58E3C3" strokeOpacity=".18" />
        <path d="M81 310H539M310 81V539" stroke="#F8FAFC" strokeOpacity=".12" />
        <path d="M128 445C189 365 239 414 310 310C375 214 431 261 500 176" stroke="url(#ringStroke)" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M136 200C204 250 227 190 310 310C372 399 430 363 492 420" stroke="#7CA8FF" strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="5 10" />
        <g filter="url(#softGlow)">
          <circle cx="128" cy="445" r="7" fill="#58E3C3" />
          <circle cx="310" cy="310" r="9" fill="#F8FAFC" />
          <circle cx="500" cy="176" r="7" fill="#F0C96A" />
        </g>
        <g className="audio-field__pulse">
          <circle cx="310" cy="310" r="31" stroke="#F8FAFC" strokeOpacity=".45" />
          <circle cx="310" cy="310" r="53" stroke="#58E3C3" strokeOpacity=".2" />
        </g>
      </svg>
      <div className="audio-field__label audio-field__label--foa">
        <AudioLines size={15} /> FOA soundfield
      </div>
      <div className="audio-field__label audio-field__label--reasoning">
        <Network size={15} /> Spatial reasoning
      </div>
      <div className="audio-field__axis audio-field__axis--x">X</div>
      <div className="audio-field__axis audio-field__axis--y">Y</div>
      <div className="audio-field__axis audio-field__axis--z">Z</div>
    </div>
  );
}

function SectionHeading({
  index,
  title,
  description,
}: {
  index: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="section-heading">
      <div className="eyebrow"><span />{index}</div>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const todayAoE = new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const heroVisualRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const title = heroTitleRef.current;
    const content = heroContentRef.current;
    const audioField = heroVisualRef.current?.querySelector<HTMLElement>(".audio-field");
    const titleText = title?.querySelector<HTMLElement>(".hero__title-text");

    if (!title || !content || !audioField || !titleText) return;

    const desktopLayout = window.matchMedia("(min-width: 901px)");
    let animationFrame = 0;
    let active = true;

    const fitTitle = () => {
      if (!active) return;

      if (!desktopLayout.matches) {
        document.documentElement.style.removeProperty("--display-title-size");
        document.documentElement.style.removeProperty("--section-title-size");
        return;
      }

      const contentLeft = content.getBoundingClientRect().left;
      const imageRight = audioField.getBoundingClientRect().right;
      const currentTextWidth = titleText.getBoundingClientRect().width;
      const currentFontSize = Number.parseFloat(window.getComputedStyle(title).fontSize);
      const targetWidth = imageRight - contentLeft;

      if (currentTextWidth <= 0 || currentFontSize <= 0 || targetWidth <= 0) return;

      const fittedSize = currentFontSize * (targetWidth / currentTextWidth);
      const safeSize = Math.min(54, Math.max(32, fittedSize));
      document.documentElement.style.setProperty("--display-title-size", `${safeSize.toFixed(3)}px`);
      document.documentElement.style.setProperty("--section-title-size", `${(safeSize * 0.88).toFixed(3)}px`);
    };

    const scheduleTitleFit = () => {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(fitTitle);
    };

    fitTitle();
    window.addEventListener("resize", scheduleTitleFit);
    document.fonts?.ready.then(scheduleTitleFit);

    return () => {
      active = false;
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", scheduleTitleFit);
      document.documentElement.style.removeProperty("--display-title-size");
      document.documentElement.style.removeProperty("--section-title-size");
    };
  }, []);

  useEffect(() => {
    const sectionIds = navItems.map((item) => item.href.slice(1));
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));
    let animationFrame = 0;

    const updateActiveSection = () => {
      const readingLine = window.scrollY + Math.min(window.innerHeight * 0.35, 260);
      let current = sectionIds[0];

      sections.forEach((section) => {
        if (section.offsetTop <= readingLine) current = section.id;
      });

      const atPageEnd =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      if (atPageEnd) current = sectionIds[sectionIds.length - 1];

      setActiveSection((previous) => (previous === current ? previous : current));
    };

    const scheduleUpdate = () => {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", scheduleUpdate);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    return () => document.body.classList.remove("menu-open");
  }, [menuOpen]);

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="RMS-AQA home" onClick={() => setMenuOpen(false)}>
          <RmsaqaMark />
          <span className="brand-copy">
            <strong>RMS-AQA</strong>
            <span>ICASSP 2027 Grand Challenge</span>
          </span>
        </a>

        <nav className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          {navItems.map((item) => {
            const section = item.href.slice(1);
            return (
              <a
                key={item.href}
                href={item.href}
                className={activeSection === section ? "is-active" : ""}
                aria-current={activeSection === section ? "location" : undefined}
                onClick={() => {
                  setActiveSection(section);
                  setMenuOpen(false);
                }}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <main id="main-content">
        <section className="hero" id="top">
          <div className="hero-grid" />
          <div className="hero-glow hero-glow--left" />
          <div className="hero-glow hero-glow--right" />
          <div className="container hero__inner">
            <div className="hero__title-block">
              <div className="conference-pill"><Sparkles size={15} /> ICASSP 2027 Grand Challenge</div>
              <h1 ref={heroTitleRef}>
                <span className="hero__title-text">
                  <span className="hero__title-primary">
                    Real-world <span className="no-break">Multi-hop</span> Spatial Audio
                  </span>{" "}
                  <span className="hero__title-accent">Question Answering Challenge</span>
                </span>
              </h1>
            </div>
            <div className="hero__content" ref={heroContentRef}>
              <p className="hero__lead">
                A unified benchmark for understanding <em>what happened</em>, <em>when</em> and
                <em> where</em> it occurred, how events relate, and <em>what to do next</em> in
                real-world smart-home soundscapes.
              </p>
              <div className="hero__actions">
                <a className="button button--primary" href="#dataset">
                  Explore the dataset <ArrowDown size={17} />
                </a>
                <a className="button button--ghost" href="#overview">
                  Challenge overview
                </a>
              </div>
              <div className="hero__meta" aria-label="Challenge highlights">
                <div><strong>10 sec</strong><span>FOA recordings</span></div>
                <div><strong>2 stages</strong><span>Grounded reasoning</span></div>
                <div><strong>6 categories</strong><span>Understanding tasks</span></div>
              </div>
              <aside className="release-announcement" aria-labelledby="test-release-title">
                <div className="release-announcement__inner">
                  <Megaphone className="release-announcement__icon" size={21} aria-hidden="true" />
                  <div className="release-announcement__copy">
                    <p id="test-release-title">Test set released</p>
                    <p>Now available on Hugging Face.</p>
                  </div>
                  <a
                    className="release-announcement__link"
                    href="https://huggingface.co/datasets/PeacefulData/RMS-AQA"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View test set <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                </div>
              </aside>
            </div>
            <div className="hero__visual" ref={heroVisualRef}>
              <AudioField />
            </div>
          </div>
          <a className="scroll-cue" href="#participation" aria-label="Scroll to call for participation">
            <span>Discover RMS-AQA</span><ArrowDown size={16} />
          </a>
        </section>

        <section className="participation section section--raised" id="participation" aria-labelledby="participation-title">
          <div className="container">
            <h2 id="participation-title">Call for Participation</h2>
            <div className="participation__copy">
              <p>
                The Real-world Multi-hop Spatial Audio Question Answering (RMS-AQA) challenge is
                proposed as a continuation of DCASE 2025 Task 5 on Audio Question Answering. Recent
                Large Audio–Language Models (LALMs) can recognize diverse acoustic events and answer
                natural-language questions, yet most benchmarks remain monaural and focus mainly on
                what happened. Practical home assistants and household robots must also reason about
                where sounds originate, how sources relate across space and time, and which actions
                are appropriate under safety constraints. RMS-AQA addresses this gap by extending
                event-level audio understanding to multi-hop spatial reasoning over realistic
                multi-channel recordings.
              </p>
              <p>
                By connecting semantic perception with temporal and spatial reasoning and
                context-aware action, RMS-AQA provides common ground
                for measuring progress toward reliable and responsible smart-home agents. We
                invite you to participate, share new ideas, and help advance intelligent systems
                that can listen, reason, and act in the physical world.
              </p>
            </div>
          </div>
        </section>

        <section className="overview section" id="overview">
          <div className="container">
            <SectionHeading index="01 / Overview" title="Challenge Overview" />
            <div className="overview-narrative">
              <p>
                RMS-AQA is a unified two-stage challenge for real-world multi-hop spatial audio
                question answering, built around 10-second First-Order Ambisonics recordings from
                smart-home environments. In Stage 1, models identify the sound events present in
                a scene. The generated semantic response then becomes part of the Stage-2 context,
                where models reason about quantities, timing, spatial location, temporal and
                spatial relations, and appropriate actions.
              </p>
              <p>
                The challenge asks systems to move beyond acoustic event recognition toward
                situated intelligence: understanding what is happening in a home, when and where
                it occurs, how events relate to one another, and what the situation requires next.
                Its goal is to advance models that combine reliable semantic perception with
                multi-hop spatial and temporal reasoning under one consistent benchmark.
              </p>
              <p>
                By connecting perception, reasoning, and risk‑aware decision making, RMS-AQA provides
                a shared testbed for research at the intersection of spatial audio, embodied AI,
                and intelligent environments. The benchmark is designed to expose both higher‑level
                reasoning capability and the propagation of errors across its two connected stages,
                supporting progress toward safer and more context‑aware smart‑home systems.
              </p>
            </div>
          </div>
        </section>

        <section className="dataset section section--raised" id="dataset">
          <div className="container">
            <SectionHeading
              index="02 / Dataset"
              title="Dataset"
              description="A unified collection of simulated and real-recorded FOA audio, paired with two-stage questions that connect scene perception to embodied reasoning."
            />

            <div className="dataset-details">
              <section className="dataset-subsection" aria-labelledby="training-validation-title">
                <h3 id="training-validation-title">Training and validation data</h3>
                <p className="dataset-subsection__intro">The training and validation data consist of:</p>
                <ul className="dataset-facts">
                  <li>
                    <strong>Audio clips:</strong> <strong>170K</strong> training clips, all simulated,
                    and <strong>5K</strong> validation clips, comprising <strong>3K</strong> simulated
                    clips and <strong>2K</strong> real-recorded clips.
                  </li>
                  <li>
                    <strong>Two-stage QA pairs:</strong> <strong>170K</strong> training pairs and
                    {" "}<strong>6K</strong> validation pairs, comprising <strong>3K</strong> paired
                    with simulated clips and <strong>3K</strong> paired with real-recorded clips.
                  </li>
                </ul>
                <p className="dataset-note">
                  Simulated audio is generated with <strong>SpatialScaper</strong> by combining dry
                  sound events with measured spatial room impulse responses from the FOA-MEIR,
                  METU-SPARG, TAU-SRIR DB, and ARNI-SRIR databases. Dry events are selected from
                  AudioSet, FSD50K, and ESC-50.
                </p>
                <p className="dataset-note">
                  The simulated validation clips use room impulse responses measured in rooms that
                  do not overlap with any measured room used for the training-set RIRs. The real
                  validation clips were captured with a <strong>Zoom H3-VR</strong> recorder.
                </p>
                <p className="dataset-note">
                  Across all splits, every QA pair is a
                  <strong> multiple-choice question (MCQ)</strong> generated by
                  <strong> GPT-5.5</strong> from templates tailored to the different question types.
                  Every audio sample is provided in
                  <strong> First-Order Ambisonics (FOA)</strong> format at <strong>24 kHz</strong>.
                </p>
              </section>

              <section className="dataset-subsection" aria-labelledby="test-data-title">
                <h3 id="test-data-title">Test data</h3>
                <p className="dataset-subsection__intro">The test data consist of:</p>
                <ul className="dataset-facts">
                  <li><strong>Audio clips:</strong> <strong>3K</strong> real-recorded clips.</li>
                  <li><strong>Two-stage QA pairs:</strong> <strong>3K</strong> pairs.</li>
                </ul>
                <p className="dataset-note">
                  The recording equipment, data format, sampling rate, and QA-generation process
                  are consistent with those used for the real-recorded validation data. All test
                  recordings were collected in rooms that do not appear in either the training or
                  validation data.
                </p>
              </section>
            </div>

            <div className="taxonomy-block">
              <div className="categories-header categories-header--stacked">
                <span className="mini-label">Stage-2 taxonomy</span>
                <h3>Six dimensions of embodied audio reasoning</h3>
                <p>Six question types connect temporal and spatial understanding with safe, context-aware action in smart homes.</p>
              </div>
              <div className="categories-grid">
                {categories.map(({ title, description, question, answer, visual, group, index }) => (
                  <article className={`task-card task-card--${group}`} key={title}>
                    <div className="task-card__header">
                      <span className="task-card__index">{index}</span>
                      <h3>{title}</h3>
                    </div>
                    <p className="task-card__description">{description}</p>
                    <div className="task-card__visual">
                      <TaskDiagram kind={visual} title={title} />
                    </div>
                    <div className="task-card__example">
                      <p><strong>Q</strong><span>{question}</span></p>
                      <p><strong>A</strong><span>{answer}</span></p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="evaluation section" id="evaluation">
          <div className="container">
            <SectionHeading
              index="03 / Evaluation"
              title="Evaluation"
              description="The official ranking will be based on A_GS2. We will also report Stage-1 accuracy, unconditional Stage-2 accuracy, and per-category accuracy for the six question categories."
            />
            <article className="metric metric--score">
              <div className="metric__content">
                <div className="metric__title"><h3>Grounded Stage-2 Accuracy</h3><span>Official ranking metric</span></div>
                <p>
                  A sample is counted as correct only when both its Stage-1 answer and Stage-2
                  answer are correct. Grounded Stage-2 accuracy, <em>A</em><sub>GS2</sub>, is the
                  proportion of these jointly correct samples across all <em>N</em> evaluation
                  samples and is the sole metric used for the official ranking.
                </p>
              </div>
              <div className="metric__formula" aria-label="Grounded Stage-2 accuracy formula">
                <BlockMath math={groundedStage2Formula} />
              </div>
            </article>
          </div>
        </section>

        <section className="resources section section--raised" id="resources">
          <div className="container">
            <SectionHeading
              index="04 / Resources"
              title="Participant Resources"
              description="Official participation materials will be released here as the challenge preparation progresses."
            />
            <div className="resource-sections">
              <section className="resource-subsection" aria-labelledby="registration-title">
                <h3 id="registration-title">Registration</h3>
                <p>Teams will register for the challenge by submitting the official registration form.</p>
                <p className="resource-pending">
                  Registration form:{" "}
                  <a
                    className="resource-link"
                    href="https://forms.gle/vpWYdEp3i6kHX7hV8"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Registration Form
                  </a>
                </p>
              </section>

              <section className="resource-subsection" aria-labelledby="dataset-baseline-title">
                <h3 id="dataset-baseline-title">Dataset &amp; Baseline</h3>
                <p>Access the official challenge data and the reference implementation from the links below.</p>
                <div className="resource-pending-list" aria-label="Dataset and baseline links">
                  <p className="resource-pending">
                    Dataset: {" "}
                    <a
                      className="resource-link"
                      href="https://huggingface.co/datasets/PeacefulData/RMS-AQA"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open the RMS-AQA dataset on Hugging Face"
                    >
                      RMS-AQA Dataset
                    </a>
                  </p>
                  <p className="resource-pending">
                    Baseline: {" "}
                    <a
                      className="resource-link"
                      href="https://github.com/rmsaqachallenge/rmsaqa-code"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open the RMS-AQA baseline code repository on GitHub"
                    >
                      Baseline Code
                    </a>{" "}
                    <strong>(Dev results updated)</strong>
                  </p>
                </div>
                <p>
                  <strong>Important:</strong> The email address on your Hugging Face dataset access
                  request must exactly match the Primary contact email used during challenge
                  registration.
                </p>
              </section>

              <section className="resource-subsection" aria-labelledby="submission-title">
                <h3 id="submission-title">Submission</h3>
                <p>
                  Each team may submit <strong>one system</strong> for official evaluation. Email the following <strong>three
                  files</strong> to <a href="mailto:rmsaqa.2027@gmail.com"><strong>rmsaqa.2027@gmail.com</strong></a>:
                  a <strong>prediction CSV</strong>, a <strong>system-description YAML</strong>, and a <strong>technical report</strong> of <strong>two or more pages</strong>.
                </p>
                <p className="submission-email-subject">
                  <strong>Email subject:</strong>{" "}
                  <code>RMS-AQA+&lt;TeamName&gt;+&lt;Institute&gt;+Submission</code>
                </p>
                <p>
                  We will reply with a <strong>confirmation email</strong> once we receive your submission.
                </p>
                <div className="submission-template-grid" aria-label="Submission templates">
                  <a className="submission-template" href="/submit_template.zip" download>
                    <span className="submission-template__icon" aria-hidden="true"><FileSpreadsheet size={21} /></span>
                    <span className="submission-template__copy">
                      <strong>CSV and YAML templates</strong>
                      <small>Download the submission template package</small>
                    </span>
                    <Download className="submission-template__download" size={18} aria-hidden="true" />
                  </a>
                  <a className="submission-template" href="https://cmsworkshops.com/ICASSP2027/papers/paper_kit.php" target="_blank" rel="noopener noreferrer">
                    <span className="submission-template__icon" aria-hidden="true"><FileCode2 size={21} /></span>
                    <span className="submission-template__copy">
                      <strong>Technical report template</strong>
                      <small>Use the official ICASSP 2027 paper template</small>
                    </span>
                  </a>
                </div>
                <div className="submission-format-note">
                  <p><strong>CSV:</strong> fill in <strong>both answer columns</strong> with the predicted <strong>answer-option labels</strong>.</p>
                  <p><strong>YAML:</strong> describe the submitted system, mark <strong>exactly one corresponding author</strong>, and declare all <strong>external datasets and pretrained models</strong>. Keep the <strong>field names unchanged</strong>.</p>
                  <p><strong>Technical report:</strong> describe the submitted system in <strong>two or more pages</strong> using the <strong>ICASSP 2027 paper template</strong>.</p>
                </div>
              </section>

              <section className="resource-subsection" aria-labelledby="guidelines-title">
                <h3 id="guidelines-title">Participation Guidelines</h3>
                <p>
                  External data and pretrained models are permitted, but must be declared in the
                  system report. Signal processing, spatial audio, machine learning, and other
                  compliant methods may be used, provided predictions follow the official
                  submission format. All participating teams must follow these rules:
                </p>
                <ol className="participation-rules">
                  <li>Each team may submit only one system for official evaluation.</li>
                  <li>
                    <p>
                    Open-source large language models (LLMs) are permitted; closed-source LLMs are
                    not. Closed-source models must not be used offline to generate reasoning
                    annotations or refine training labels. No individual model may exceed 32 billion
                    (<strong>32B</strong>) total parameters. In cascaded, multi-stage, or ensemble systems, each
                    component model must be at most <strong>32B</strong> parameters, and the combined parameter count
                    of all models must not exceed <strong>100B</strong>.
                    </p>
                    <p>
                    Count all parameters in modules used during
                    inference, including frozen weights, all experts in mixture-of-experts (MoE)
                    models, LoRA adapters, audio encoders, and spatial audio encoders. For MoE models,
                    count all experts, not just those activated for a given input. LoRA and other
                    low-rank adaptations merged into existing weight matrices at inference do not
                    add to the parameter count. Unused submodules, such as a vision encoder, talker,
                    or codec decoder, may be removed and excluded. New modules added to a base model,
                    including projection layers, additional encoder heads, and cross-attention layers,
                    must be counted if used during inference.
                    </p>
                  </li>
                  <li>
                    The validation set must not be used to train or calibrate the final system.
                  </li>
                  <li>
                    Manual annotation or modification of evaluation data, use of hidden labels or
                    metadata, and evaluation-set leakage are prohibited. Unsupervised use of
                    evaluation data is also prohibited, including clustering clips by recording
                    conditions or adapting a model without labels.
                  </li>
                </ol>
                <p className="resource-contact">
                  For participation inquiries, contact the organizing committee at
                  {" "}<a href="mailto:rmsaqa.2027@gmail.com">
                    <Mail size={16} aria-hidden="true" /> rmsaqa.2027@gmail.com
                  </a>.
                </p>
              </section>
            </div>
          </div>
        </section>

        <section className="timeline section" id="timeline">
          <div className="container">
            <SectionHeading
              index="05 / Timeline"
              title="Challenge Timeline"
              description="Key dates for registration, data release, evaluation, submissions, and the ICASSP 2027 challenge session. All dates and times are Anywhere on Earth (AoE, UTC−12)."
            />
            <ol className="timeline-list" role="list">
              {timelineItems.map((item) => {
                const { date, dateTime, event } = item;
                const completed = ("endDate" in item ? item.endDate : dateTime) < todayAoE;
                const content = <><time dateTime={dateTime}>{date}:</time>{" "}<span>{event}</span></>;
                return (
                  <li
                    className={`timeline-row${completed ? " timeline-row--complete" : ""}`}
                    key={`${date}-${event}`}
                    aria-label={completed ? `${date}: ${event} (completed)` : undefined}
                  >
                    {completed ? <s>{content}</s> : content}
                  </li>
                );
              })}
            </ol>

          </div>
        </section>

        <section className="organizers section section--raised" id="organizers">
          <div className="container">
            <SectionHeading
              index="06 / Organizers"
              title="Organizing Committee"
              description="The RMS-AQA challenge is organized by researchers from both academia and industry."
            />
            <div className="committee-block">
              <ul className="committee-list" role="list" aria-label="Organizing committee members">
                {committeeMembers.map(({ name, affiliation }) => (
                  <li className="committee-member" key={name}>
                    <strong>{name}</strong><span>, {affiliation}</span>
                  </li>
                ))}
              </ul>
              <div className="committee-contact">
                <span className="mini-label">Organizers contact</span>
                <a href="mailto:rmsaqa.2027@gmail.com">
                  <Mail size={17} aria-hidden="true" /> rmsaqa.2027@gmail.com
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div className="footer-brand">
            <RmsaqaMark />
            <div><strong>RMS-AQA</strong><span>Real-world Multi-hop Spatial Audio Question Answering Challenge</span></div>
          </div>
          <p>ICASSP 2027 Grand Challenge · Preliminary website · Details subject to update</p>
          <a href="#top">Back to top <ArrowDown className="back-top-arrow" size={15} /></a>
        </div>
      </footer>
    </div>
  );
}
