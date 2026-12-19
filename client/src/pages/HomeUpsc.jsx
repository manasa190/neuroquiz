import { createElement, useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight, ArrowUpRight, CalendarDays, Check, Circle, BookOpenCheck, ClipboardList, Target,
  Scale, Landmark, Globe2, TrendingUp, Leaf, FlaskConical, Calculator,
} from "lucide-react";
import UserAvatar from "../components/UserAvatar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import useSummary, { fmtAvg } from "../lib/useSummary.js";
import { loadJSON } from "../lib/storage.js";
import api from "../lib/api.js";
import { upscSubjectBanks } from "../assets/dataset/upsc-data.js";
import AccordionGallery from "../components/ui/AccordionGallery.jsx";
import DotGrid from "../components/ui/DotGrid.jsx";
import RevisionQueue from "../components/upsc/RevisionQueue.jsx";

const INK = "#20332f";
const FOREST = "#183936";
const BRASS = "#a8845c";
const PAPER = "#f7f6f1";

const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const dailyQuestionCount = 5;
const syllabusTopicCount = 19;

const streakOf = (history) => {
  let n = 0;
  const d = new Date();
  if (!history[dateKey(d)]) d.setDate(d.getDate() - 1);
  while (history[dateKey(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
};

const getChallengeWeek = (history) =>
  Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = dateKey(date);
    return {
      key,
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      complete: Boolean(history[key]),
    };
  });

const subjects = [
  { id: "polity", name: "Indian Polity", Icon: Scale },
  { id: "history", name: "History", Icon: Landmark },
  { id: "geography", name: "Geography", Icon: Globe2 },
  { id: "economy", name: "Economy", Icon: TrendingUp },
  { id: "environment", name: "Environment", Icon: Leaf },
  { id: "scitech", name: "Science & Tech", Icon: FlaskConical },
  { id: "csat", name: "CSAT", Icon: Calculator },
];

const fade = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.45 } };

export default function HomeUpsc() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { summary } = useSummary("upsc");
  const [analytics, setAnalytics] = useState(null);
  const [analyticsError, setAnalyticsError] = useState("");

  const loadAnalytics = useCallback(async () => {
    try {
      const { data } = await api.get("/api/results/analytics?track=upsc");
      setAnalytics(data);
      setAnalyticsError("");
    } catch (error) {
      setAnalyticsError(
        error?.response?.data?.message || "Could not load your UPSC analytics.",
      );
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const today = dateKey();
  const total = summary.totalCorrect + summary.totalWrong;
  const accuracy = total ? Math.round((summary.totalCorrect / total) * 100) : 0;
  const dailyHistory = useMemo(() => loadJSON("daily:history", {}), []);
  const streak = useMemo(() => streakOf(dailyHistory), [dailyHistory]);
  const challengeWeek = useMemo(() => getChallengeWeek(dailyHistory), [dailyHistory]);
  const answeredToday = useMemo(
    () => Object.keys(loadJSON(`daily:answers:${today}`, {})).length,
    [today],
  );
  const covered = useMemo(
    () => Object.values(loadJSON("syllabus:checked", {})).filter(Boolean).length,
    []
  );
  const syllabusProgress = Math.round((covered / syllabusTopicCount) * 100);
  const completedChallengeDays = challengeWeek.filter((day) => day.complete).length;
  const weakestSubject = analytics?.weakestSubject;
  const bankSize = (id) => Object.values(upscSubjectBanks[id] || {}).flat().length;
  const first = user?.name?.split(" ")[0];

  const stats = [
    { label: "UPSC sessions saved", value: summary.totalAssessments || 0 },
    { label: "Questions correct", value: summary.totalCorrect || 0 },
    { label: "Overall accuracy", value: `${accuracy}%` },
    { label: "Avg. time / test", value: fmtAvg(summary.avgTimeSec) },
  ];

  const tools = [
    {
      title: "Subject-wise Practice",
      description: "Seven Prelims subjects with adaptive difficulty and instant explanations.",
      to: "/upsc/practice",
      image: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1400&q=85",
      alt: "Open books and study notes",
    },
    {
      title: "Graded Mock Assessment",
      description: "Timed, full-length test with a performance summary and review.",
      to: "/upsc/assessment",
      image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1400&q=85",
      alt: "Notebook and pen ready for an exam",
    },
    {
      title: "Daily Challenge",
      description: "Fresh questions every day. Build a consistent study streak.",
      to: "/upsc/daily",
      image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1400&q=85",
      alt: "Planning a focused daily study routine",
    },
    {
      title: "Syllabus Tracker",
      description: "Track Prelims and Mains topics against the official syllabus.",
      to: "/upsc/syllabus",
      image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1400&q=85",
      alt: "Reviewing documents and a study plan",
    },
    {
      title: "Reference Library",
      description: "Curated books, sources and study material for each stage.",
      to: "/resources",
      image: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1400&q=85",
      alt: "A collection of books for study and reference",
    },
    {
      title: "Performance Analytics",
      description: "Review past attempts and identify weak areas.",
      to: "/results?track=upsc",
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=85",
      alt: "Analytics charts on a digital dashboard",
    },
  ];

  return (
    <div className="min-h-screen text-slate-700" style={{ background: PAPER }}>
      <main>
        <div className="relative isolate overflow-hidden">
          <DotGrid
            background
            className="opacity-100"
            baseColor="#829188"
            activeColor="#a8845c"
            dotSize={2.2}
            gap={21}
            proximity={175}
            strength={20}
            shockStrength={15}
            opacity={0.52}
          />
        <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-8 lg:pt-14 lg:pb-10">
          <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-10 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="relative z-10">
                <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.17em] text-slate-500">
                  <span className="w-2 h-2 rounded-full" style={{ background: BRASS }} />
                  Union Public Service Commission · Civil Services
                </p>
                <h1 className="font-sans text-[2.5rem] sm:text-5xl lg:text-[3.5rem] leading-[1.08] tracking-tight font-semibold mt-6 mb-5" style={{ color: INK }}>
                  {first ? `Welcome back, ${first}.` : "Prepare with purpose."}
                  <span className="block mt-2 text-[#60766d]">Build the rank you aim for.</span>
                </h1>
                <p className="text-slate-600 text-base sm:text-lg max-w-xl leading-relaxed mb-8">
                  A considered workspace for Prelims preparation: focused practice, realistic mocks and a clear view of your progress.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => navigate("/upsc/practice")}
                    className="group inline-flex items-center gap-2 px-5 py-3 rounded-lg text-white text-sm font-semibold transition hover:brightness-110"
                    style={{ background: FOREST }}
                  >
                    Start practicing <ArrowRight size={17} className="transition group-hover:translate-x-1" />
                  </button>
                  <button
                    onClick={() => navigate("/upsc/assessment")}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 bg-white/70 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-white"
                  >
                    Take a mock test
                  </button>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12 }}
              className="relative isolate overflow-hidden rounded-2xl min-h-[300px] border border-[#254944] text-white shadow-lg shadow-[#183936]/10"
              style={{ background: FOREST }}
            >
              <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-br from-white/[0.05] via-transparent to-black/10" />
              <div className="relative z-10 p-6 sm:p-7">
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/10">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar user={user} size={44} ring="ring-2 ring-[#b6a27d]" />
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{user?.name || "Aspirant"}</p>
                      <p className="text-xs text-white/60 truncate">{user?.targetExam || "UPSC Civil Services"}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70">
                    Your momentum
                  </span>
                </div>
                <dl className="grid grid-cols-2 gap-3 pt-5">
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                    <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-white/55">Daily streak</dt>
                    <dd className="mt-2 text-3xl font-semibold tracking-tight">{streak}<span className="ml-1.5 text-sm font-medium text-white/60">days</span></dd>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                    <dt className="text-[10px] font-medium uppercase tracking-[0.14em] text-white/55">Topics covered</dt>
                    <dd className="mt-2 text-3xl font-semibold tracking-tight">{covered}</dd>
                  </div>
                </dl>
                <button
                  onClick={() => navigate("/upsc/daily")}
                  className="mt-4 w-full flex items-center justify-between rounded-lg px-4 py-3 text-sm font-semibold transition hover:bg-white"
                  style={{ background: "#edf0e9", color: FOREST }}
                >
                  Continue with today’s challenge <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-2xl border border-[#e4e5df] bg-white/80 backdrop-blur-[2px] divide-x divide-y lg:divide-y-0 divide-[#e9e9e4]">
            {stats.map((stat) => (
              <div key={stat.label} className="px-5 py-5 sm:px-7">
                <p className="text-3xl font-semibold tracking-tight" style={{ color: INK }}>{stat.value}</p>
                <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>
        </div>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-16">
          {createElement(motion.div, { ...fade, className: "mb-7" }, (
            <>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: BRASS }}>Preparation</p>
            <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-sans text-2xl sm:text-3xl font-semibold tracking-tight" style={{ color: INK }}>Choose your next session</h2>
              <p className="text-sm text-slate-500">Build consistency, one focused session at a time.</p>
            </div>
            </>
          ))}
          <AccordionGallery
            items={tools.map(({ title, description, to, image, alt }) => ({
              label: title,
              description,
              image,
              alt,
              onSelect: () => navigate(to),
            }))}
            defaultIndex={0}
            accentColor="#d4c3a0"
            overlayColor="#183936"
            height={350}
            gap={8}
            radius={14}
            expandRatio={0.52}
            trigger="hover"
          />
        </section>

        <section className="border-y border-[#e7e7e1] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-14">
            <motion.div {...fade} className="mb-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: BRASS }}>Question bank</p>
              <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
                <h2 className="font-sans text-2xl sm:text-3xl font-semibold tracking-tight" style={{ color: INK }}>Practice by subject</h2>
                <p className="text-sm text-slate-500">Seven core areas for a well-rounded preparation.</p>
              </div>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {subjects.map(({ id, name, Icon }, index) => (
                <button
                  key={id}
                  onClick={() => navigate("/upsc/practice")}
                  className="group min-h-[130px] rounded-xl border border-[#e7e9e3] bg-[#fbfbf9] p-4 text-left transition hover:border-[#b8c5bb] hover:bg-white"
                >
                  <div className="flex items-center justify-between">
                    {createElement(Icon, { size: 19, strokeWidth: 1.8, style: { color: FOREST } })}
                    <span className="text-[10px] font-medium tracking-wide text-slate-400">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <p className="mt-5 text-sm font-semibold leading-snug" style={{ color: INK }}>{name}</p>
                  <p className="mt-1 text-[11px] text-slate-500">{bankSize(id)} questions</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-3">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: BRASS }}>Your preparation desk</p>
              <h2 className="font-sans mt-2 text-2xl sm:text-3xl font-semibold tracking-tight" style={{ color: INK }}>A focused plan for today</h2>
            </div>
            <p className="inline-flex items-center gap-2 text-xs font-medium text-slate-500">
              <CalendarDays size={15} />
              {new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
            </p>
          </div>

          <div className="grid lg:grid-cols-[1.45fr_0.75fr] gap-4">
            <div className="overflow-hidden rounded-2xl border border-[#e3e5df] bg-white">
              <div className="flex items-center justify-between gap-4 border-b border-[#ecece7] px-5 py-4 sm:px-6">
                <div>
                  <p className="text-sm font-semibold" style={{ color: INK }}>Three purposeful sessions</p>
                  <p className="mt-1 text-xs text-slate-500">Pick up where your preparation needs you most.</p>
                </div>
                <span className="rounded-full bg-[#eef2ed] px-3 py-1 text-[11px] font-semibold text-[#456158]">
                  {answeredToday >= dailyQuestionCount ? "Daily challenge complete" : "3-step plan"}
                </span>
              </div>

              <div className="divide-y divide-[#eeeeea]">
                <button
                  onClick={() => navigate("/upsc/daily")}
                  className="group flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-[#fbfbf8] sm:px-6"
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${answeredToday >= dailyQuestionCount ? "bg-[#e7f1e9] text-[#3d7250]" : "bg-[#f3efe5] text-[#94784b]"}`}>
                    {answeredToday >= dailyQuestionCount ? <Check size={17} /> : <Target size={17} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold" style={{ color: INK }}>
                      Daily challenge
                      <span className="text-xs font-normal text-slate-500">{Math.min(answeredToday, dailyQuestionCount)}/{dailyQuestionCount} questions</span>
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">Build recall with today’s mixed Prelims questions.</span>
                    <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[#edf0eb]">
                      <span className="block h-full rounded-full bg-[#6e8b78] transition-all" style={{ width: `${Math.min(100, (answeredToday / dailyQuestionCount) * 100)}%` }} />
                    </span>
                  </span>
                  <ArrowUpRight size={17} className="shrink-0 text-slate-400 transition group-hover:text-[#183936]" />
                </button>

                <button
                  onClick={() => navigate("/upsc/syllabus")}
                  className="group flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-[#fbfbf8] sm:px-6"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef2ed] text-[#456158]">
                    <BookOpenCheck size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold" style={{ color: INK }}>
                      Advance your syllabus
                      <span className="text-xs font-normal text-slate-500">{covered}/{syllabusTopicCount} topics · {syllabusProgress}%</span>
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">Mark a topic studied and keep your coverage balanced.</span>
                    <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[#edf0eb]">
                      <span className="block h-full rounded-full bg-[#a8845c] transition-all" style={{ width: `${Math.min(100, syllabusProgress)}%` }} />
                    </span>
                  </span>
                  <ArrowUpRight size={17} className="shrink-0 text-slate-400 transition group-hover:text-[#183936]" />
                </button>

                <button
                  onClick={() => weakestSubject
                    ? navigate(`/upsc/practice?subject=${encodeURIComponent(weakestSubject.subject)}`)
                    : navigate(summary.totalAssessments ? "/results?track=upsc" : "/upsc/assessment")}
                  className="group flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-[#fbfbf8] sm:px-6"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eef2ed] text-[#456158]">
                    <ClipboardList size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold" style={{ color: INK }}>
                      {weakestSubject
                        ? `Focus on ${weakestSubject.topic}`
                        : summary.totalAssessments
                          ? "Review your mock performance"
                          : "Take your first full mock"}
                      <span className="text-xs font-normal text-slate-500">
                        {weakestSubject
                          ? `${weakestSubject.accuracy}% accuracy across ${weakestSubject.attempts} attempts`
                          : summary.totalAssessments
                            ? `${summary.totalAssessments} completed · ${accuracy}% accuracy`
                            : "Timed, all-subject assessment"}
                      </span>
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      {weakestSubject
                        ? "Recommended from your recent question-level results."
                        : "Use timed practice to build confidence under exam conditions."}
                    </span>
                  </span>
                  <ArrowUpRight size={17} className="shrink-0 text-slate-400 transition group-hover:text-[#183936]" />
                </button>
              </div>
            </div>

            <aside className="rounded-2xl border border-[#e3e5df] bg-[#f0f2ec] p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">Consistency</p>
                  <h3 className="font-sans mt-2 text-lg font-semibold tracking-tight" style={{ color: INK }}>Your last 7 days</h3>
                </div>
                <span className="text-2xl font-semibold tracking-tight" style={{ color: INK }}>{completedChallengeDays}<span className="ml-1 text-xs font-medium text-slate-500">/ 7</span></span>
              </div>
              <p className="mt-1 text-xs text-slate-500">Daily challenges completed</p>
              <div className="mt-6 grid grid-cols-7 gap-2">
                {challengeWeek.map((day) => (
                  <div key={day.key} className="flex flex-col items-center gap-2">
                    <span
                      aria-label={`${day.label}: ${day.complete ? "challenge completed" : "not completed"}`}
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${day.complete ? "bg-[#476b5a] text-white" : "border border-[#d5dbd2] bg-white/70 text-slate-300"}`}
                    >
                      {day.complete ? <Check size={14} /> : <Circle size={7} fill="currentColor" />}
                    </span>
                    <span className="text-[10px] font-medium text-slate-500">{day.label}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate("/upsc/daily")}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#36584c] transition hover:text-[#20332f]"
              >
                {answeredToday >= dailyQuestionCount ? "View today’s challenge" : "Continue today’s challenge"}
                <ArrowRight size={14} />
              </button>
            </aside>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-3">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: BRASS }}>Adaptive preparation</p>
              <h2 className="font-sans mt-2 text-2xl sm:text-3xl font-semibold tracking-tight" style={{ color: INK }}>Review, learn, improve</h2>
            </div>
            <button
              onClick={() => navigate("/upsc/practice?subject=current-affairs")}
              className="inline-flex items-center gap-2 rounded-lg border border-[#d6ded6] bg-white px-4 py-2.5 text-sm font-semibold text-[#36584c] transition hover:border-[#9aac9e] hover:bg-[#f8faf7]"
            >
              Open dated current-affairs brief <ArrowUpRight size={15} />
            </button>
          </div>
          {analyticsError ? (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              <p>{analyticsError}</p>
              <button onClick={loadAnalytics} className="mt-2 font-semibold underline underline-offset-2">Retry analytics</button>
            </div>
          ) : !analytics ? (
            <div role="status" className="rounded-xl border border-[#e3e5df] bg-white p-5 text-sm text-slate-500">
              Loading your question-level insights…
            </div>
          ) : (
            <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-4">
              <RevisionQueue
                reviews={analytics.dueReviews || []}
                onReviewed={loadAnalytics}
              />
              <div className="rounded-2xl border border-[#e3e5df] bg-white p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">Question-level results</p>
                    <h3 className="font-sans mt-2 text-lg font-semibold" style={{ color: INK }}>Subject accuracy</h3>
                  </div>
                  <button
                    onClick={() => navigate("/results?track=upsc")}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#456158] hover:text-[#20332f]"
                  >
                    All results <ArrowUpRight size={14} />
                  </button>
                </div>
                {analytics.subjectPerformance.length ? (
                  <div className="mt-5 space-y-4">
                    {analytics.subjectPerformance.slice(0, 5).map((subject) => (
                      <button
                        key={subject.subject}
                        onClick={() => navigate(`/upsc/practice?subject=${encodeURIComponent(subject.subject)}`)}
                        className="group block w-full text-left"
                      >
                        <span className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                          <span className="font-semibold capitalize text-slate-700">{subject.topic}</span>
                          <span className="shrink-0 text-slate-500">{subject.accuracy}% · {subject.attempts} attempted</span>
                        </span>
                        <span className="block h-2 overflow-hidden rounded-full bg-[#edf0eb]">
                          <span
                            className="block h-full rounded-full bg-[#6e8b78] transition-all group-hover:bg-[#456b57]"
                            style={{ width: `${subject.accuracy}%` }}
                          />
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm leading-relaxed text-slate-500">
                    Complete a saved UPSC practice session or mock to build your subject-by-subject accuracy profile.
                  </p>
                )}
                {analytics.mockTrend?.length > 0 && (
                  <div className="mt-6 border-t border-[#ecece7] pt-4">
                    <p className="mb-3 text-xs font-semibold text-slate-600">Recent GS mock scores</p>
                    <div className="flex flex-wrap gap-2">
                      {analytics.mockTrend.slice(-5).map((attempt, index) => (
                        <span key={`${attempt.date}-${index}`} className="rounded-lg bg-[#f0f2ec] px-3 py-2 text-xs font-semibold text-[#36584c]">
                          {attempt.score}/{attempt.maxScore}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-16">
          <motion.div {...fade} className="mb-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: BRASS }}>The examination</p>
            <h2 className="font-sans mt-2 text-2xl sm:text-3xl font-semibold tracking-tight" style={{ color: INK }}>A clear path through the Civil Services exam</h2>
          </motion.div>
          <div className="grid md:grid-cols-3 overflow-hidden rounded-2xl border border-[#e3e5df] bg-white">
            {[
              { n: "01", t: "Preliminary", d: "Objective screening through General Studies Paper I and qualifying CSAT." },
              { n: "02", t: "Mains", d: "Nine written papers assessing depth, analysis and expression." },
              { n: "03", t: "Personality Test", d: "An interview assessing judgement, clarity and suitability for public service." },
            ].map((stage, index) => (
              <div key={stage.n} className={`p-6 sm:p-7 ${index ? "border-t md:border-t-0 md:border-l border-[#e8e9e4]" : ""}`}>
                <p className="text-xs font-semibold tracking-[0.14em]" style={{ color: BRASS }}>{stage.n} <span className="ml-2 text-slate-400">/ 03</span></p>
                <h3 className="font-sans mt-4 mb-2 text-lg font-semibold tracking-tight" style={{ color: INK }}>{stage.t}</h3>
                <p className="text-sm leading-relaxed text-slate-500">{stage.d}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e1e3dc] bg-[#f1f1eb]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <p className="font-semibold tracking-wide" style={{ color: INK }}>NeuroQuiz <span className="font-normal text-slate-500">· Civil Services Prep</span></p>
          <p>Consistency over intensity. Keep going.</p>
        </div>
      </footer>
    </div>
  );
}
