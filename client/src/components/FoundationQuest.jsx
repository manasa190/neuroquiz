import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export const foundationQuests = [
  {
    id: "percentages", name: "Percentages", emoji: "💯", color: "from-pink-400 to-rose-500", questions: [
      { q: "What is 25% of 80?", o: ["10", "20", "25", "40"], a: 1, tip: "25% is one quarter. 80 ÷ 4 = 20." },
      { q: "A toy costs ₹200. What is 10% of its price?", o: ["₹10", "₹20", "₹30", "₹40"], a: 1, tip: "10% means one tenth. ₹200 ÷ 10 = ₹20." },
      { q: "Which fraction is the same as 50%?", o: ["1/4", "1/3", "1/2", "3/4"], a: 2, tip: "50% is half of a whole, which is 1/2." },
    ],
  },
  {
    id: "profit-loss", name: "Profit & Loss", emoji: "📈", color: "from-emerald-400 to-teal-500", questions: [
      { q: "A book costs ₹40 and sells for ₹50. What is the profit?", o: ["₹5", "₹10", "₹40", "₹90"], a: 1, tip: "Profit = selling price − cost price: ₹50 − ₹40 = ₹10." },
      { q: "You buy a ball for ₹80 and sell it for ₹70. Is it a profit or loss?", o: ["₹10 profit", "₹10 loss", "₹70 profit", "No change"], a: 1, tip: "You got ₹10 less than you paid, so it is a ₹10 loss." },
      { q: "A toy costs ₹100. You sell it for ₹100. What happened?", o: ["Profit", "Loss", "No profit or loss", "Double profit"], a: 2, tip: "The buying and selling prices are equal, so there is no profit or loss." },
    ],
  },
  {
    id: "interest", name: "Interest", emoji: "🏦", color: "from-amber-400 to-orange-500", questions: [
      { q: "You save ₹100 and earn ₹10 interest. How much do you have now?", o: ["₹90", "₹100", "₹110", "₹120"], a: 2, tip: "Add the interest to your savings: ₹100 + ₹10 = ₹110." },
      { q: "What is 10% interest on ₹200 for one year?", o: ["₹2", "₹10", "₹20", "₹40"], a: 2, tip: "10% of ₹200 is ₹20." },
      { q: "If your savings earn ₹5 each year, how much interest in 2 years?", o: ["₹5", "₹7", "₹10", "₹15"], a: 2, tip: "₹5 each year for 2 years is ₹5 × 2 = ₹10." },
    ],
  },
  {
    id: "ratio", name: "Ratio", emoji: "⚖️", color: "from-sky-400 to-blue-500", questions: [
      { q: "There are 2 red marbles and 3 blue ones. What is red : blue?", o: ["2 : 3", "3 : 2", "2 : 5", "5 : 2"], a: 0, tip: "Write the number of red marbles first, then blue: 2 : 3." },
      { q: "Share 12 cookies equally between 3 friends. How many each?", o: ["3", "4", "6", "9"], a: 1, tip: "12 ÷ 3 = 4 cookies for each friend." },
      { q: "Which ratio is the same as 2 : 4?", o: ["1 : 2", "2 : 1", "3 : 4", "4 : 2"], a: 0, tip: "Divide both parts by 2: 2 : 4 becomes 1 : 2." },
    ],
  },
  {
    id: "ages", name: "Ages", emoji: "🎂", color: "from-violet-400 to-fuchsia-500", questions: [
      { q: "Mia is 8. Her brother is 3 years older. How old is he?", o: ["5", "8", "11", "13"], a: 2, tip: "3 years older means add 3: 8 + 3 = 11." },
      { q: "Sam is 10. His sister is half his age. How old is she?", o: ["2", "5", "10", "20"], a: 1, tip: "Half of 10 is 5." },
      { q: "A child is 7 now. How old will they be in 2 years?", o: ["5", "7", "8", "9"], a: 3, tip: "Add 2 years: 7 + 2 = 9." },
    ],
  },
];

export default function FoundationQuest({ title, emoji = "🗺️", questions, timed = false, onAnswer, onComplete, onClose }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [seconds, setSeconds] = useState(60);
  const [finished, setFinished] = useState(false);
  const question = questions[index];
  const answered = picked !== null;
  const complete = finished || index >= questions.length;
  const completionNotified = useRef(false);

  useEffect(() => {
    if (!timed || complete) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => {
      if (value <= 1) {
        window.clearInterval(timer);
        setFinished(true);
        return 0;
      }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [timed, complete]);

  useEffect(() => {
    if (complete && !completionNotified.current) {
      completionNotified.current = true;
      onComplete?.(score, questions.length);
    }
  }, [complete, onComplete, questions.length, score]);

  const choose = (optionIndex) => {
    if (answered || complete) return;
    const correct = optionIndex === question.a;
    setPicked(optionIndex);
    if (correct) setScore((value) => value + 1);
    onAnswer?.(question, correct);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setPicked(null);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#304861]/55 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={title}>
      <motion.div initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="my-auto w-full max-w-xl rounded-[30px] border-4 border-white bg-[#fffaf1] p-5 shadow-2xl sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fff0b8] text-2xl">{emoji}</span><div><p className="text-xs font-black uppercase tracking-widest text-[#9b87ad]">{timed ? "60-second challenge" : "Foundation quest"}</p><h2 className="text-xl font-black text-[#4e5278]">{title}</h2></div></div>
          <button onClick={onClose} className="rounded-full px-3 py-2 text-sm font-bold text-slate-500 hover:bg-white" aria-label="Close quest">Close</button>
        </div>
        {!complete ? <>
          <div className="mb-5 flex items-center justify-between text-sm font-black text-[#77769a]"><span>Question {index + 1} of {questions.length}</span>{timed && <span className={seconds <= 10 ? "text-rose-600" : ""}>⏱ {seconds}s</span>}</div>
          <div className="mb-5 h-3 overflow-hidden rounded-full bg-[#ece8f5]"><motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400" animate={{ width: `${((index + (answered ? 1 : 0)) / questions.length) * 100}%` }} /></div>
          <p className="mb-5 text-xl font-black leading-snug text-[#4e5278]">{question.q}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {question.o.map((option, optionIndex) => {
              const isCorrect = answered && optionIndex === question.a;
              const isWrong = answered && optionIndex === picked && !isCorrect;
              return <motion.button key={optionIndex} whileTap={!answered ? { scale: 0.97 } : undefined} onClick={() => choose(optionIndex)} className={`rounded-2xl border-2 px-4 py-4 text-left font-bold transition ${isCorrect ? "border-emerald-400 bg-emerald-100 text-emerald-800" : isWrong ? "border-rose-300 bg-rose-50 text-rose-800" : "border-white bg-white text-[#5e5979] hover:border-sky-200 hover:bg-sky-50"}`}><span className="mr-2 inline-grid h-7 w-7 place-items-center rounded-full bg-[#f2effa] text-xs">{"ABCD"[optionIndex]}</span>{option}</motion.button>;
            })}
          </div>
          <AnimatePresence>{answered && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 rounded-2xl bg-white p-4 text-sm text-[#62627c]"><p className="mb-1 font-black">{picked === question.a ? "✨ You got it! +10 XP" : "🌱 Learning is progress"}</p><p>{question.tip}</p><button onClick={next} className="mt-3 rounded-xl bg-violet-600 px-5 py-2.5 font-black text-white hover:bg-violet-700">{index + 1 === questions.length ? "See my reward" : "Next question →"}</button></motion.div>}</AnimatePresence>
        </> : <div className="py-8 text-center"><div className="mb-3 text-6xl">{score === questions.length ? "🏆" : score > 0 ? "🌟" : "🌱"}</div><h3 className="text-2xl font-black text-[#4e5278]">{timed && seconds === 0 ? "Time’s up!" : "Quest complete!"}</h3><p className="mt-2 text-[#78738c]">You got {score} of {questions.length} right. Every try helps your skills grow.</p><button onClick={onClose} className="mt-6 rounded-2xl bg-emerald-500 px-7 py-3 font-black text-white shadow-[0_5px_0_rgba(16,120,88,.2)] hover:bg-emerald-600">Back to my garden</button></div>}
      </motion.div>
    </div>
  );
}
