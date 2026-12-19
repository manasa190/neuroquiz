import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Brain, Heart, Landmark, Sprout, Check } from "lucide-react";
import { useLevel } from "../context/LevelContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import ParticlesComponent from "../components/ParticlesComponent.jsx";

export default function LevelSelect() {
  const navigate = useNavigate();
  const { setLevel } = useLevel();
  const { user } = useAuth();

  const chooseLevel = (level) => {
    setLevel(level);
    navigate("/", { replace: true });
  };

  const cards = [
    {
      id: "foundation",
      icon: Sprout,
      title: "Foundation Level",
      tag: "Low level preparation",
      text: "Aptitude basics: percentages, profit and loss, interest, ratio and ages with adaptive difficulty.",
      points: ["Practice mode", "Traditional & adaptive assessments", "Results and progress"],
      panel: "from-[#edf8ef] to-[#dff1e4]",
      border: "border-[#cbe2d1]",
      iconBg: "bg-[#cfe7d5] text-[#477257]",
      button: "bg-[#4f7e61] hover:bg-[#416d52]",
    },
    {
      id: "upsc",
      icon: Landmark,
      title: "High Level",
      tag: "UPSC preparation",
      text: "Prelims-style questions in 7 subjects, daily challenge with streaks, syllabus tracker and resources.",
      points: ["Subject-wise & mock practice", "UPSC graded assessment with AI summary", "Daily challenge, syllabus tracker"],
      panel: "from-[#f4f1e8] to-[#e7dfcd]",
      border: "border-[#ddd3bb]",
      iconBg: "bg-[#dfd3b1] text-[#725d32]",
      button: "bg-[#76623f] hover:bg-[#625136]",
    },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#eef7f7] via-[#f9f8f2] to-[#e7f1f5] px-4 py-10 text-slate-800 sm:px-6">
      <ParticlesComponent />
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-8rem] top-[-8rem] h-80 w-80 rounded-full bg-[#dcefe2]/70 blur-3xl" />
        <div className="absolute bottom-[-10rem] right-[-7rem] h-96 w-96 rounded-full bg-[#eadfd0]/60 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d6e4d8] bg-white text-[#5c8067] shadow-sm">
            <Brain size={22} />
          </div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.24em] text-[#7d9181]">NeuroQuiz</p>
          <h1 className="text-4xl font-serif font-semibold text-[#34443a] sm:text-5xl">
            Welcome{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-3 text-base text-[#718075]">Choose where you would like to begin.</p>
        </motion.div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.button
                key={card.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + index * 0.08 }}
                whileHover={{ y: -5 }}
                onClick={() => chooseLevel(card.id)}
                className={`group min-h-[390px] rounded-[28px] border ${card.border} bg-gradient-to-br ${card.panel} p-7 text-left shadow-[0_18px_50px_rgba(74,91,79,0.08)] transition-shadow hover:shadow-[0_22px_60px_rgba(74,91,79,0.14)]`}
              >
                <div className={`mb-7 flex h-14 w-14 items-center justify-center rounded-2xl ${card.iconBg}`}>
                  <Icon size={27} strokeWidth={1.8} />
                </div>
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#7b877f]">{card.tag}</p>
                <h2 className="font-serif text-3xl font-semibold text-[#35463b]">{card.title}</h2>
                <p className="mt-4 min-h-[72px] text-sm leading-6 text-[#6f7d73]">{card.text}</p>
                <ul className="mt-5 space-y-2.5 text-sm text-[#526158]">
                  {card.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/70"><Check size={12} /></span>
                      {point}
                    </li>
                  ))}
                </ul>
                <span className={`mt-7 flex w-full items-center justify-between rounded-xl px-5 py-3.5 text-sm font-bold text-white ${card.button}`}>
                  Continue
                  <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </span>
              </motion.button>
            );
          })}

          <motion.button
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24 }}
            whileHover={{ y: -5 }}
            onClick={() => navigate("/soulsync")}
            className="group min-h-[390px] rounded-[28px] border border-[#dcbfca] bg-gradient-to-br from-[#f8edf2] to-[#eedfe6] p-7 text-left shadow-[0_18px_50px_rgba(116,82,99,0.08)] transition-shadow hover:shadow-[0_22px_60px_rgba(116,82,99,0.14)]"
          >
            <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e7cfd9] text-[#855f70]">
              <Heart size={27} strokeWidth={1.8} />
            </div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#987a89]">Wellbeing</p>
            <h2 className="font-serif text-3xl font-semibold text-[#5b4652]">SoulSync</h2>
            <p className="mt-4 min-h-[72px] text-sm leading-6 text-[#806f77]">
              A softer space to reflect, plan quietly, and focus through soundscapes and thoughtful tools.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-[#6d5a64]">
              {["Mood and midnight reflections", "Future letters", "Nature soundscapes", "Quiet focus timer"].map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/70"><Check size={12} /></span>
                  {point}
                </li>
              ))}
            </ul>
            <span className="mt-7 flex w-full items-center justify-between rounded-xl bg-[#926c7d] px-5 py-3.5 text-sm font-bold text-white transition-colors group-hover:bg-[#7f5d6e]">
              Open SoulSync
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </span>
          </motion.button>
        </div>

        <p className="mt-7 text-center text-xs font-medium text-[#9a9d95]">You can switch between these spaces anytime.</p>
      </div>
    </main>
  );
}
