import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import DiffAssess from "./difficultassess.jsx";
import LevelBanner from "../components/LevelBanner.jsx";
import {
  upscSubjectBanks,
  upscPrelimsGSQuestions,
  upscCurrentAffairsQuestions,
} from "../assets/dataset/upsc-data.js";
import { UPSC_GS_MARKING_SCHEME } from "../lib/upscExam.js";

const count = (bank) => Object.values(bank).flat().length;

const subjects = [
  {
    id: "mock",
    title: "UPSC Prelims GS Paper I Mock",
    description: "100 mixed General Studies questions in a timed paper with negative marking and answer review.",
    questions: upscPrelimsGSQuestions,
    examConfig: {
      questionLimit: 100,
      durationMinutes: 120,
      adaptive: false,
      allowSkip: true,
      markingScheme: UPSC_GS_MARKING_SCHEME,
    },
    icon: "🎯",
    color: "from-violet-500 to-fuchsia-500",
    time: "100 questions · 120 mins",
  },
  {
    id: "current-affairs",
    title: "Current Affairs · Science & Tech · 03 Nov 2026",
    description: "A dated three-question brief based on an official ISRO update, with a direct source link in review.",
    questions: upscCurrentAffairsQuestions,
    examConfig: {
      adaptive: false,
      questionLimit: 3,
      examLabel: "Current affairs review",
    },
    icon: "🛰️",
    color: "from-cyan-700 to-sky-600",
    time: "3 questions · Dated source",
  },
  { id: "polity", title: "Indian Polity", description: "Constitution, Fundamental Rights, Parliament, amendments and landmark cases.", questions: upscSubjectBanks.polity, icon: "⚖️", color: "from-blue-500 to-indigo-500", time: "15-20 mins" },
  { id: "history", title: "History", description: "Ancient, medieval and modern India, and the freedom struggle.", questions: upscSubjectBanks.history, icon: "🏺", color: "from-amber-500 to-orange-500", time: "15-20 mins" },
  { id: "geography", title: "Geography", description: "Indian and world geography, climate, rivers, soils and landforms.", questions: upscSubjectBanks.geography, icon: "🗺️", color: "from-emerald-500 to-green-500", time: "15-20 mins" },
  { id: "economy", title: "Indian Economy", description: "Monetary policy, budget, banking, inflation and development concepts.", questions: upscSubjectBanks.economy, icon: "💹", color: "from-rose-500 to-pink-500", time: "15-20 mins" },
  { id: "environment", title: "Environment & Ecology", description: "Biodiversity, conventions, conservation and climate change.", questions: upscSubjectBanks.environment, icon: "🌿", color: "from-teal-500 to-cyan-500", time: "15-20 mins" },
  { id: "scitech", title: "Science & Technology", description: "Space, biotech, nuclear, IT and everyday science.", questions: upscSubjectBanks.scitech, icon: "🔬", color: "from-sky-500 to-blue-500", time: "15-20 mins" },
  { id: "csat", title: "CSAT: Reasoning & Aptitude", description: "Logical reasoning, numeracy and data problems in UPSC CSAT style.", questions: upscSubjectBanks.csat, icon: "🧮", color: "from-purple-500 to-violet-500", time: "15-20 mins" },
];

export default function UpscPractice() {
  const [searchParams] = useSearchParams();
  const [selected, setSelected] = useState(() => {
    const requestedSubject = searchParams.get("subject");
    return subjects.find((subject) => subject.id === requestedSubject) || null;
  });

  if (selected) {
    return (
      <div className="h-screen w-screen relative">
        <div className="relative z-10">
          <div className="absolute top-4 left-4 z-20">
            <button
              onClick={() => setSelected(null)}
              className="bg-white hover:bg-gray-50 text-gray-700 font-medium px-4 py-2 rounded-xl shadow-lg border border-gray-200"
            >
              ← Back to Subjects
            </button>
          </div>
          <DiffAssess
            questionsData={selected.questions}
            assessmentTitle={`UPSC: ${selected.title}`}
            assessmentSubtitle={selected.description}
            mode={selected.id === "mock" ? "assessment" : "practice"}
            saveResult
            track="upsc"
            examConfig={selected.examConfig || null}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-rose-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <LevelBanner active="upsc" />
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-3">UPSC Practice</h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Choose a subject or take the full mock. Difficulty adapts as you answer correctly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelected(s)}
              className="text-left bg-white rounded-3xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition overflow-hidden border border-slate-100"
            >
              <div className={`bg-gradient-to-r ${s.color} p-5 text-white`}>
                <div className="text-3xl mb-2">{s.icon}</div>
                <h3 className="text-xl font-black">{s.title}</h3>
              </div>
              <div className="p-5">
                <p className="text-sm text-slate-600 mb-4">{s.description}</p>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Questions</span>
                  <span className="font-bold text-slate-800">{count(s.questions)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Time</span>
                  <span className="font-bold text-slate-800">{s.time}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
