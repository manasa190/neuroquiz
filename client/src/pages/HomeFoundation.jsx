import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../context/AuthContext.jsx";
import useSummary from "../lib/useSummary.js";
import { loadJSON, saveJSON } from "../lib/storage.js";
import LazyFloatPool from "../components/LazyFloatPool.jsx";
import FoundationQuest, { foundationQuests } from "../components/FoundationQuest.jsx";

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const yesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const initialGame = () => {
  const saved = loadJSON("foundation:game", {});
  return {
    xp: 0,
    streak: 0,
    lastActive: "",
    day: today(),
    answeredToday: 0,
    correctToday: 0,
    questCompleteToday: false,
    completedTopics: [],
    missed: [],
    ...saved,
    ...(saved.day === today() ? {} : { day: today(), answeredToday: 0, correctToday: 0, questCompleteToday: false }),
  };
};

// Small warm-up bank for the "Quick Brain Boost" widget
const QUICK = [
  { q: "What is 25% of 240?", o: ["50", "60", "70", "80"], a: 1, tip: "25% = 1/4, and 240 ÷ 4 = 60." },
  { q: "A shirt costs ₹500 and is sold at 20% profit. Selling price?", o: ["₹550", "₹580", "₹600", "₹620"], a: 2, tip: "20% of 500 = 100, so 500 + 100 = ₹600." },
  { q: "Simple interest on ₹1000 at 10% per year for 2 years?", o: ["₹100", "₹150", "₹200", "₹250"], a: 2, tip: "SI = P × R × T / 100 = 1000 × 10 × 2 / 100 = ₹200." },
  { q: "Divide 60 in the ratio 2 : 3. The larger part is?", o: ["24", "30", "36", "40"], a: 2, tip: "Total parts = 5, one part = 12, larger = 3 × 12 = 36." },
  { q: "A is twice as old as B. B is 15. How old is A?", o: ["25", "30", "35", "45"], a: 1, tip: "2 × 15 = 30." },
  { q: "If cost price is ₹800 and selling price is ₹720, loss % is?", o: ["8%", "10%", "12%", "15%"], a: 1, tip: "Loss = 80, 80/800 × 100 = 10%." },
  { q: "What is 15% of 200?", o: ["25", "30", "35", "40"], a: 1, tip: "10% = 20, 5% = 10, so 30." },
  { q: "Ratio of 1 hour to 40 minutes is?", o: ["2 : 3", "3 : 2", "1 : 40", "5 : 3"], a: 1, tip: "60 : 40 = 3 : 2." },
];

const badgeDefs = [
  { id: "first", emoji: "🚀", name: "First Test", need: (s) => s.totalAssessments >= 1 },
  { id: "c10", emoji: "⭐", name: "10 Correct", need: (s) => s.totalCorrect >= 10 },
  { id: "c50", emoji: "🔥", name: "50 Correct", need: (s) => s.totalCorrect >= 50 },
  { id: "c100", emoji: "👑", name: "100 Correct", need: (s) => s.totalCorrect >= 100 },
  { id: "t5", emoji: "🎯", name: "5 Tests", need: (s) => s.totalAssessments >= 5 },
];

function Ring({ value, max, size = 120 }) {
  const r = (size - 14) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, max ? value / max : 0);
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#ede9fe" strokeWidth="12" fill="none" />
      <motion.circle
        cx={size / 2} cy={size / 2} r={r} stroke="url(#g)" strokeWidth="12" fill="none" strokeLinecap="round"
        strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct) }}
        transition={{ duration: 0.8 }}
      />
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function HomeFoundation() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { summary } = useSummary("foundation");

  const goal = user?.dailyGoal || 10;
  const [game, setGame] = useState(initialGame);
  const [quest, setQuest] = useState(null);
  const [qi, setQi] = useState(() => Math.floor(Math.random() * QUICK.length));
  const [picked, setPicked] = useState(null);
  const [streakCombo, setCombo] = useState(0);

  useEffect(() => saveJSON("foundation:game", game), [game]);

  const recordAnswer = (question, isCorrect, topic) => {
    const id = `${topic}:${question.q}`;
    setGame((previous) => {
      const currentDay = today();
      const missed = isCorrect
        ? previous.missed.filter((item) => item.id !== id)
        : [...previous.missed.filter((item) => item.id !== id), { ...question, id, topic }];
      return {
        ...previous,
        day: currentDay,
        streak: previous.lastActive === currentDay ? previous.streak : previous.lastActive === yesterday() ? previous.streak + 1 : 1,
        lastActive: currentDay,
        answeredToday: previous.day === currentDay ? previous.answeredToday + 1 : 1,
        correctToday: previous.day === currentDay ? previous.correctToday + Number(isCorrect) : Number(isCorrect),
        questCompleteToday: previous.day === currentDay ? previous.questCompleteToday : false,
        xp: previous.xp + (isCorrect ? 10 : 0),
        missed,
      };
    });
  };

  const finishQuest = (topicId, score, total) => {
    setGame((previous) => {
      const currentDay = today();
      const sameDay = previous.day === currentDay;
      const alreadyMastered = topicId === "daily-dash" || previous.completedTopics.includes(topicId);
      const mastered = topicId !== "daily-dash" && score >= Math.ceil(total * 0.67) && !alreadyMastered;
      const dailyBonus = !sameDay || !previous.questCompleteToday ? 20 : 0;
      return {
        ...previous,
        day: currentDay,
        questCompleteToday: true,
        completedTopics: mastered ? [...previous.completedTopics, topicId] : previous.completedTopics,
        xp: previous.xp + dailyBonus + (mastered ? 25 : 0),
      };
    });
  };

  const openTopicQuest = (topic) => setQuest({
    id: topic.id,
    title: topic.name,
    emoji: topic.emoji,
    questions: topic.questions,
    timed: false,
  });

  const startDailyDash = () => {
    const shuffled = [...foundationQuests.flatMap((item) => item.questions)];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    setQuest({ id: "daily-dash", title: "Daily Dash", emoji: "⚡", questions: shuffled.slice(0, 10), timed: true });
  };

  const q = QUICK[qi];
  const answered = picked !== null;
  const correct = answered && picked === q.a;

  const choose = (i) => {
    if (answered) return;
    setPicked(i);
    setCombo((c) => (i === q.a ? c + 1 : 0));
    recordAnswer(q, i === q.a, q.topic || "Quick Boost");
  };
  const next = () => {
    let n = qi;
    while (n === qi) n = Math.floor(Math.random() * QUICK.length);
    setQi(n);
    setPicked(null);
  };

  const dailyAnswers = game.day === today() ? game.answeredToday : 0;
  const dailyCorrect = game.day === today() ? game.correctToday : 0;
  const questCompleteToday = game.day === today() && game.questCompleteToday;
  const xp = (summary.totalCorrect || 0) * 10 + game.xp;
  const lvl = Math.floor(xp / 100) + 1;
  const xpInLevel = xp % 100;
  const first = user?.name?.split(" ")[0] || "Champ";
  const badges = useMemo(() => badgeDefs.map((b) => ({ ...b, got: b.need(summary) })), [summary]);
  const goalMet = dailyAnswers >= goal;
  const plant = ["🌱", "🌿", "🪴", "🌳"][Math.min(3, Math.floor(xp / 100))];
  const activeStreak = game.lastActive === today() || game.lastActive === yesterday() ? game.streak : 0;

  return (
    <div className="min-h-screen font-rounded overflow-x-hidden bg-[#fffaf1]">
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-[#64b6c4] text-white">
        <LazyFloatPool height="100%" interactive />
        <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#315d74]/15 via-transparent to-[#315d74]/10" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-16 grid lg:grid-cols-[1.15fr_.85fr] gap-8 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 border border-white/30 backdrop-blur rounded-full text-sm font-black mb-5 shadow-lg">
              🌱 Foundation Level · Level {lvl}
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight mb-5">
              Hey {first}!
              <br />Ready to level up?
            </h1>
            <p className="text-lg text-white/90 max-w-lg mb-8">
              Learn aptitude the fun way. Answer questions, earn XP, unlock badges and watch your skills grow every day.
            </p>
            <div className="flex flex-wrap gap-4">
              <motion.button whileHover={{ scale: 1.06, rotate: -1 }} whileTap={{ scale: 0.95 }} onClick={() => navigate("/practice")} className="px-8 py-4 bg-[#fff3b8] text-[#5c5e8a] font-black rounded-2xl shadow-[0_10px_0_rgba(116,92,150,.22)] border-2 border-white/70">
                🎮 Start Practice
              </motion.button>
              <motion.button whileHover={{ scale: 1.06, rotate: 1 }} whileTap={{ scale: 0.95 }} onClick={() => navigate("/assessment/selection")} className="px-8 py-4 bg-white/15 border-2 border-white/60 font-black rounded-2xl shadow-lg hover:bg-white/25">
                📝 Take a Test
              </motion.button>
            </div>
          </motion.div>

          {/* Goal + XP card */}
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="bg-white/95 text-slate-800 rounded-[28px] p-6 shadow-[0_22px_60px_rgba(78,76,145,.22)] border-4 border-white/70">
            <div className="flex items-center gap-6">
              <div className="relative shrink-0">
                  <Ring value={dailyAnswers} max={goal} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-violet-700">{Math.min(dailyAnswers, goal)}</span>
                  <span className="text-xs font-bold text-slate-400">of {goal}</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-400 uppercase">Daily goal</p>
                <p className="text-xl font-black">{goalMet ? "Goal smashed! 🎉" : "Keep going!"}</p>
                <p className="text-sm text-slate-500">Answer {goal} questions today. Change it in your profile.</p>
              </div>
            </div>
            <div className="mt-6">
              <div className="flex justify-between text-sm font-bold mb-2">
                <span className="text-violet-700">⚡ Level {lvl}</span>
                <span className="text-slate-400">{xpInLevel}/100 XP</span>
              </div>
              <div className="h-4 bg-violet-100 rounded-full overflow-hidden">
                <motion.div className="h-full bg-gradient-to-r from-violet-500 to-pink-500 rounded-full" initial={{ width: 0 }} animate={{ width: `${xpInLevel}%` }} transition={{ duration: 0.8 }} />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---------- Quick Brain Boost ---------- */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <div className="bg-white/95 rounded-[30px] shadow-[0_18px_50px_rgba(116,92,150,.14)] border-4 border-[#fff] p-5 sm:p-8 relative overflow-hidden">
          <div className="absolute -right-5 -top-5 h-24 w-24 rounded-full bg-[#fff0b8] opacity-70" />
          <div className="absolute -bottom-8 left-16 h-20 w-20 rounded-full bg-[#dff5ee] opacity-70" />
          <div className="flex items-center justify-between mb-5">
            <h2 className="relative text-2xl font-black text-[#5c5e8a]">⚡ Quick Brain Boost</h2>
            {streakCombo > 1 && (
              <motion.span key={streakCombo} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-sm font-black">
                🔥 {streakCombo} in a row!
              </motion.span>
            )}
          </div>
          <p className="text-lg font-bold text-slate-700 mb-5">{q.q}</p>
          <div className="grid sm:grid-cols-2 gap-3">
            {q.o.map((opt, i) => {
              const isRight = answered && i === q.a;
              const isWrong = answered && i === picked && i !== q.a;
              return (
                <motion.button
                  key={`${qi}-${i}`}
                  whileHover={!answered ? { scale: 1.03 } : {}}
                  whileTap={!answered ? { scale: 0.97 } : {}}
                  animate={isWrong ? { x: [0, -8, 8, -6, 6, 0] } : isRight ? { scale: [1, 1.06, 1] } : {}}
                  onClick={() => choose(i)}
                  className={`px-5 py-4 rounded-2xl border-2 text-left font-bold transition-colors ${
                    isRight ? "bg-[#dff5ee] border-[#63b99a] text-[#28705a] shadow-[0_6px_0_rgba(99,185,154,.22)]"
                    : isWrong ? "bg-[#ffe5e8] border-[#f08a98] text-[#9b4b59]"
                    : "bg-[#f9f8ff] border-[#e5e2f5] hover:border-[#8d94c9] hover:bg-[#eef2ff] hover:-translate-y-1 shadow-[0_4px_0_rgba(157,163,204,.16)]"
                  }`}
                >
                  <span className="inline-flex w-7 h-7 mr-3 rounded-full bg-white border items-center justify-center text-sm">{"ABCD"[i]}</span>
                  {opt} {isRight && "✅"} {isWrong && "❌"}
                </motion.button>
              );
            })}
          </div>
          <AnimatePresence>
            {answered && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`mt-5 p-4 rounded-2xl ${correct ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                <p className="font-black mb-1 text-lg">{correct ? "🎉 Brilliant! +10 XP" : "🤔 Nice try! The secret is:"}</p>
                <p className="text-sm">{q.tip}</p>
                <button onClick={next} className="mt-3 px-5 py-2 bg-violet-600 text-white font-bold rounded-xl hover:bg-violet-700">Next question →</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ---------- Daily missions + growing companion ---------- */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 pt-12 sm:px-6 lg:grid-cols-[1.3fr_.7fr]">
        <div className="rounded-[30px] border-4 border-white bg-[#fff] p-5 shadow-[0_14px_40px_rgba(116,92,150,.10)] sm:p-7">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-xs font-black uppercase tracking-[0.2em] text-[#8a94bd]">Little wins add up</p><h2 className="mt-1 text-2xl font-black text-[#4e5278]">🧭 Today’s mini-quests</h2></div>
            <span className="rounded-full bg-orange-100 px-3 py-1.5 text-sm font-black text-orange-700">🔥 {activeStreak} day streak</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { emoji: "✏️", title: "Answer 3", value: Math.min(dailyAnswers, 3), max: 3, done: dailyAnswers >= 3 },
              { emoji: "✨", title: "Get 2 right", value: Math.min(dailyCorrect, 2), max: 2, done: dailyCorrect >= 2 },
              { emoji: "🗺️", title: "Finish a quest", value: Number(questCompleteToday), max: 1, done: questCompleteToday },
            ].map((mission) => <div key={mission.title} className={`rounded-2xl border-2 p-4 ${mission.done ? "border-emerald-200 bg-emerald-50" : "border-[#eeeaf5] bg-[#faf9ff]"}`}>
              <div className="flex items-center justify-between"><span className="text-xl">{mission.emoji}</span><span className="text-xs font-black text-[#938ba5]">{mission.value}/{mission.max}</span></div>
              <p className="mt-2 font-black text-[#565676]">{mission.title}</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white"><div className={`h-full rounded-full ${mission.done ? "bg-emerald-400" : "bg-violet-300"}`} style={{ width: `${(mission.value / mission.max) * 100}%` }} /></div>
              {mission.done && <p className="mt-2 text-xs font-black text-emerald-700">Done! You did it 🎉</p>}
            </div>)}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} onClick={startDailyDash} className="rounded-2xl bg-gradient-to-r from-[#f6a84d] to-[#f47772] px-5 py-3 font-black text-white shadow-[0_5px_0_rgba(202,104,75,.22)]">⚡ Play 60-second Daily Dash</motion.button>
            <button disabled={!game.missed.length} onClick={() => setQuest({ id: "review", title: "Mistake Garden", emoji: "🔁", questions: game.missed, timed: false })} className="rounded-2xl border-2 border-[#e7e1f1] bg-white px-5 py-3 font-black text-[#686285] disabled:cursor-not-allowed disabled:opacity-45">🌼 Water my review garden ({game.missed.length})</button>
          </div>
        </div>

        <motion.div whileHover={{ y: -3 }} className="relative overflow-hidden rounded-[30px] border-4 border-white bg-gradient-to-br from-[#ddf5e8] via-[#f2f8d8] to-[#fff0c2] p-6 shadow-[0_14px_40px_rgba(116,92,150,.10)]">
          <div className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-white/40" />
          <p className="relative text-xs font-black uppercase tracking-[0.2em] text-emerald-800/65">Your learning buddy</p>
          <motion.div key={plant} initial={{ scale: 0.7, y: 10 }} animate={{ scale: 1, y: 0 }} className="relative my-2 text-center text-7xl drop-shadow-sm">{plant}</motion.div>
          <h3 className="relative text-center text-xl font-black text-[#476c5b]">Pip is growing!</h3>
          <p className="relative mt-1 text-center text-sm font-semibold text-[#65806e]">{lvl < 2 ? "Earn XP to help Pip sprout." : `Level ${lvl} Pip is ready for a new adventure.`}</p>
          <div className="relative mt-4 flex justify-center gap-2" aria-label={`${lvl} companion growth stages reached`}>
            {["🌱", "🌿", "🪴", "🌳"].map((stage, index) => <span key={stage} className={`grid h-9 w-9 place-items-center rounded-full ${index <= Math.min(3, Math.floor(xp / 100)) ? "bg-white shadow-sm" : "bg-white/35 grayscale opacity-45"}`}>{stage}</span>)}
          </div>
          <p className="relative mt-2 text-center text-xs font-bold text-[#65806e]">Correct answers earn 10 XP · Quest mastery earns bonus XP</p>
        </motion.div>
      </section>

      {/* ---------- Topics ---------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#8a94bd]">Choose your adventure</p>
            <h2 className="mt-1 text-3xl font-black text-[#4e5278]">Pick a topic and play 🎮</h2>
          </div>
          <span className="rounded-full bg-[#fff0b8] px-4 py-2 text-sm font-black text-[#7d7040]">New quest unlocked ⭐</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
          {foundationQuests.map((t, i) => (
            <motion.button
              key={t.id}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}
              whileHover={{ y: -8, rotate: i % 2 ? 2 : -2 }} whileTap={{ scale: 0.95 }}
              onClick={() => openTopicQuest(t)}
              className={`relative aspect-square rounded-[26px] bg-gradient-to-br ${t.color} text-white shadow-[0_12px_0_rgba(88,91,140,.12)] border-4 border-white/60 flex flex-col items-center justify-center gap-3 p-4`}
            >
              {game.completedTopics.includes(t.id) && <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2 py-1 text-xs font-black text-emerald-700">⭐ Mastered</span>}
              <span className="text-5xl">{t.emoji}</span>
              <span className="font-black text-lg text-center leading-tight">{t.name}</span>
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black">3-question quest →</span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* ---------- Stats + badges ---------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 grid lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-3xl p-8 shadow-lg border border-violet-100">
          <h3 className="text-2xl font-black mb-6">📊 Your progress</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { v: summary.totalAssessments || 0, l: "Tests", c: "bg-violet-100 text-violet-700" },
              { v: summary.totalCorrect || 0, l: "Correct", c: "bg-emerald-100 text-emerald-700" },
              { v: summary.totalWrong || 0, l: "To review", c: "bg-amber-100 text-amber-700" },
            ].map((s) => (
              <motion.div key={s.l} whileHover={{ scale: 1.06 }} className={`rounded-2xl p-5 ${s.c}`}>
                <p className="text-4xl font-black">{s.v}</p>
                <p className="text-sm font-bold">{s.l}</p>
              </motion.div>
            ))}
          </div>
          <button onClick={() => navigate("/results?track=foundation")} className="mt-6 w-full py-3 rounded-xl bg-violet-600 text-white font-bold hover:bg-violet-700">
            See all results →
          </button>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-lg border border-violet-100">
          <h3 className="text-2xl font-black mb-6">🏅 Badges</h3>
          <div className="grid grid-cols-5 gap-3">
            {badges.map((b) => (
              <motion.div key={b.id} whileHover={{ scale: 1.12, rotate: 4 }} className={`flex flex-col items-center text-center ${b.got ? "" : "opacity-35 grayscale"}`} title={b.got ? "Unlocked!" : "Locked"}>
                <span className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-200 to-orange-300 flex items-center justify-center text-2xl shadow">{b.emoji}</span>
                <span className="text-xs font-bold mt-2 leading-tight">{b.name}</span>
              </motion.div>
            ))}
          </div>
          <p className="text-sm text-slate-500 mt-6">Answer more questions correctly to unlock every badge.</p>
        </div>
      </section>
      {quest && <FoundationQuest
        title={quest.title}
        emoji={quest.emoji}
        questions={quest.questions}
        timed={quest.timed}
        onAnswer={(question, isCorrect) => recordAnswer(question, isCorrect, quest.id === "review" ? question.topic : quest.title)}
        onComplete={(score, total) => finishQuest(quest.id, score, total)}
        onClose={() => setQuest(null)}
      />}
    </div>
  );
}
