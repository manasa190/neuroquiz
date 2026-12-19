import { createElement, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  CalendarHeart, PenLine, MoonStar, Timer, CloudRain,
  Heart, ChevronLeft, ChevronRight, LockKeyhole, UnlockKeyhole, Save,
  Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles,
} from "lucide-react";
import { loadJSON, saveJSON } from "../lib/storage.js";
import CrystalizedBallFull from "../components/CrystalizedBallFull.jsx";

const moods = [
  { value: "calm", emoji: "☁️", label: "Calm", color: "#b8d8cc" },
  { value: "happy", emoji: "🌷", label: "Happy", color: "#f2b6c6" },
  { value: "tender", emoji: "🫶", label: "Tender", color: "#d8b6d8" },
  { value: "tired", emoji: "🌙", label: "Tired", color: "#c8c7e8" },
  { value: "anxious", emoji: "🫧", label: "Anxious", color: "#e8c8a4" },
];

const prompts = [
  "What did my mind carry today that I can finally set down?",
  "Name one small thing that felt like a soft place to land.",
  "What am I afraid to admit that I already understand?",
  "If today had a quiet colour, what would it be?",
  "What deserves a little more patience from me?",
];

const featureMeta = {
  mood: { title: "Mood Calendar", icon: CalendarHeart, eyebrow: "Gentle check-ins", color: "#f4c1ce" },
  letter: { title: "Letter to My Future Self", icon: PenLine, eyebrow: "A note through time", color: "#dbc0dc" },
  midnight: { title: "Midnight Thoughts", icon: MoonStar, eyebrow: "When the world is quiet", color: "#bfc1df" },
  soundscapes: { title: "Nature Soundscapes", icon: CloudRain, eyebrow: "Rain · Forest · Sea · more", color: "#bed4dc" },
  focus: { title: "Quiet Focus", icon: Timer, eyebrow: "A calm study timer", color: "#c8d7e8" },
};

const soundscapes = [
  { key: "rain", emoji: "🌧️", label: "Rain", description: "A quiet shower, soft and steady", audio: "/sounds/rain.mp3" },
  { key: "forest", emoji: "🍃", label: "Forest", description: "Leaves moving through a green hush", audio: "/sounds/forest.mp3" },
  { key: "sea", emoji: "🌊", label: "Sea", description: "Slow tides and a little open space", audio: "/sounds/ocean.mp3" },
  { key: "fireplace", emoji: "🔥", label: "Fireplace", description: "A warm glow and drifting embers", audio: "/sounds/fireplace.mp3" },
  { key: "snow", emoji: "❄️", label: "Snowfall", description: "Soft snow settling into the quiet", audio: "/sounds/snow.mp3" },
  { key: "night", emoji: "🌙", label: "Night sky", description: "A moonlit pause beneath the stars", audio: "/sounds/night.mp3" },
  { key: "meadow", emoji: "✨", label: "Meadow", description: "Fireflies floating through evening air", audio: "/sounds/meadow.mp3" },
];

const dateKey = (d) => {
  const date = new Date(d);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

function MoodCalendar() {
  const reduceMotion = useReducedMotion();
  const [month, setMonth] = useState(() => new Date());
  const [entries, setEntries] = useState(() => loadJSON("soulsync:moods", {}));
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));

  const year = month.getFullYear();
  const mon = month.getMonth();
  const first = new Date(year, mon, 1).getDay();
  const days = new Date(year, mon + 1, 0).getDate();
  const today = dateKey(new Date());
  const selectedMood = entries[selectedDate];
  const monthPrefix = `${year}-${String(mon + 1).padStart(2, "0")}`;
  const monthCheckIns = Object.keys(entries).filter(
    (key) => key.startsWith(monthPrefix) && entries[key],
  ).length;

  const setMood = (mood) => {
    const next = { ...entries };
    if (mood) next[selectedDate] = mood;
    else delete next[selectedDate];
    setEntries(next);
    saveJSON("soulsync:moods", next);
  };
  const monthName = month.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-2xl border border-[#e9ece5] bg-[#f8f9f5] px-4 py-3">
        <button
          type="button"
          onClick={() => setMonth(new Date(year, mon - 1, 1))}
          className="flex h-9 w-9 items-center justify-center rounded-full text-[#718078] transition hover:bg-white hover:text-[#35564b]"
          aria-label="Previous month"
        >
          <ChevronLeft size={18} />
        </button>
        <div className="text-center">
          <h3 className="font-serif text-lg text-[#344b43]">{monthName}</h3>
          <p className="mt-0.5 text-[11px] text-[#8b9990]">{monthCheckIns} gentle check-ins</p>
        </div>
        <button
          type="button"
          onClick={() => setMonth(new Date(year, mon + 1, 1))}
          className="flex h-9 w-9 items-center justify-center rounded-full text-[#718078] transition hover:bg-white hover:text-[#35564b]"
          aria-label="Next month"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="rounded-2xl border border-[#edf0e9] bg-white/70 p-3 sm:p-4">
        <div className="mb-3 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9aa59d]">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day}>{day}</span>)}
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {Array.from({ length: first }).map((_, index) => <span key={`empty-${index}`} />)}
          {Array.from({ length: days }).map((_, index) => {
            const day = index + 1;
            const key = dateKey(new Date(year, mon, day));
            const mood = moods.find((item) => item.value === entries[key]);
            const isSelected = key === selectedDate;
            const isToday = key === today;
            const isFuture = key > today;
            return (
              <motion.button
                type="button"
                whileHover={isFuture || reduceMotion ? undefined : { y: -2 }}
                key={key}
                onClick={() => !isFuture && setSelectedDate(key)}
                disabled={isFuture}
                aria-label={`${new Date(year, mon, day).toLocaleDateString("en-US", { month: "long", day: "numeric" })}${mood ? `, ${mood.label}` : ", no check-in"}${isToday ? ", today" : ""}`}
                aria-pressed={isSelected}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border text-sm transition ${
                  isSelected
                    ? "border-[#80998a] bg-[#edf3ed] text-[#35564b] shadow-sm"
                    : isFuture
                      ? "cursor-not-allowed border-transparent bg-transparent text-[#c5ccc6]"
                      : "border-transparent bg-[#f7f8f5] text-[#61736a] hover:border-[#dce6dc] hover:bg-white"
                }`}
              >
                <span className="text-xs font-medium sm:text-sm">{day}</span>
                {mood ? (
                  <span className="mt-0.5 text-sm leading-none sm:text-base">{mood.emoji}</span>
                ) : isToday ? (
                  <span className="mt-1 h-1 w-1 rounded-full bg-[#9e8062]" />
                ) : null}
                {isToday && <span className="absolute -bottom-1 text-[8px] font-semibold uppercase tracking-wide text-[#8e765a]">Today</span>}
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-[#e6ebe4] bg-[#f8f9f5] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8b9990]">
              A small check-in
            </p>
            <p className="mt-1 font-serif text-lg text-[#40564c]">
              {new Date(`${selectedDate}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric" })}
            </p>
          </div>
          <p className="max-w-[230px] text-xs leading-relaxed text-[#8b9990]">
            No right or wrong feeling. Choose what feels closest, or leave the day blank.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {moods.map((mood) => {
            const selected = selectedMood === mood.value;
            return (
              <button
                type="button"
                key={mood.value}
                onClick={() => setMood(selected ? "" : mood.value)}
                aria-pressed={selected}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                  selected
                    ? "border-[#9caf9f] bg-white text-[#35564b] shadow-sm"
                    : "border-white bg-white/60 text-[#718078] hover:border-[#dce6dc] hover:bg-white"
                }`}
              >
                <span>{mood.emoji}</span>{mood.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function FutureLetter() {
  const [letters, setLetters] = useState(() => loadJSON("soulsync:letters", []));
  const [text, setText] = useState("");
  const [unlock, setUnlock] = useState("");
  const save = () => {
    if (!text.trim() || !unlock) return;
    const next = [{ id: Date.now(), text: text.trim(), unlock, created: dateKey(new Date()) }, ...letters];
    setLetters(next); saveJSON("soulsync:letters", next); setText(""); setUnlock("");
  };
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#eee8ee] bg-[#faf7fa] p-4 sm:p-5">
        <label htmlFor="future-letter" className="text-xs font-semibold uppercase tracking-[0.12em] text-[#907b8d]">Write to future you</label>
        <textarea
          id="future-letter"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="A little hope, a reminder, or something you want to remember…"
          className="mt-3 h-36 w-full resize-y rounded-2xl border border-[#ece7ec] bg-white px-4 py-3 text-sm leading-relaxed text-[#5f5260] outline-none transition placeholder:text-[#b6aab7] focus:border-[#c5b4c7] focus:ring-4 focus:ring-[#e8dfe9]/60"
        />
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="future-letter-date">Choose when to open this letter</label>
          <input
            id="future-letter-date"
            type="date"
            value={unlock}
            min={dateKey(new Date())}
            onChange={(e) => setUnlock(e.target.value)}
            className="rounded-full border border-[#e9e5e9] bg-white px-4 py-2.5 text-sm text-[#716473] outline-none focus:border-[#c5b4c7]"
          />
          <button
            type="button"
            onClick={save}
            disabled={!text.trim() || !unlock}
            className="flex items-center justify-center gap-2 rounded-full bg-[#536b60] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#40584d] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Save size={15} /> Seal this letter
          </button>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[11px] leading-relaxed text-[#9a8d9c]">
          <LockKeyhole size={13} /> Your letters are saved only in this browser.
        </p>
      </div>
      <div className="mt-5 space-y-2">
        {letters.map((letter) => {
          const available = dateKey(new Date()) >= letter.unlock;
          return (
            <article key={letter.id} className="rounded-2xl border border-[#eee8ee] bg-white/75 p-4 text-sm text-[#716473]">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#958798]">Written {letter.created}</span>
                {available ? (
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[#647b6c]"><UnlockKeyhole size={14} /> Ready to open</span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs text-[#9a8d9c]"><LockKeyhole size={14} /> Opens {letter.unlock}</span>
                )}
              </div>
              {available ? <p className="whitespace-pre-wrap leading-relaxed">{letter.text}</p> : <p className="italic text-[#a69aa7]">This letter is resting until its special day.</p>}
            </article>
          );
        })}
      </div>
    </div>
  );
}

function MidnightThoughts() {
  const [saved, setSaved] = useState(() => loadJSON("soulsync:midnight", []));
  const [answer, setAnswer] = useState("");
  const prompt = prompts[Math.floor(new Date().getDate()) % prompts.length];
  const save = () => {
    if (!answer.trim()) return;
    const next = [{ id: Date.now(), prompt, answer: answer.trim(), date: dateKey(new Date()) }, ...saved];
    setSaved(next); saveJSON("soulsync:midnight", next); setAnswer("");
  };
  return <div className="space-y-4">
    <div className="rounded-2xl border border-[#e9e6ef] bg-[#f7f6fa] p-5 sm:p-6">
      <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#7b7894] shadow-sm"><MoonStar size={19} /></span>
      <p className="font-serif text-xl leading-relaxed text-[#514d62]">“{prompt}”</p>
    </div>
    <label htmlFor="midnight-thought" className="sr-only">Write a reflection</label>
    <textarea
      id="midnight-thought"
      value={answer}
      onChange={(e) => setAnswer(e.target.value)}
      placeholder="Let the thought arrive…"
      className="h-32 w-full resize-y rounded-2xl border border-[#ece9ef] bg-white px-4 py-3 text-sm leading-relaxed text-[#5f586c] outline-none transition placeholder:text-[#aaa5b2] focus:border-[#c8c4d6] focus:ring-4 focus:ring-[#e9e7f0]/60"
    />
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-[11px] text-[#9994a2]">A few honest words are enough.</p>
      <button type="button" onClick={save} disabled={!answer.trim()} className="rounded-full bg-[#666680] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#53536c] disabled:cursor-not-allowed disabled:opacity-40">Keep this thought</button>
    </div>
    {saved.length > 0 && (
      <div className="border-t border-[#ece9ef] pt-4">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9994a2]">Recent reflections</p>
        <div className="space-y-2">
          {saved.slice(0, 3).map((entry) => (
            <article key={entry.id} className="rounded-xl bg-[#f8f7fa] px-4 py-3">
              <p className="text-[10px] font-medium text-[#a19aaa]">{entry.date}</p>
              <p className="mt-1 text-sm leading-relaxed text-[#665f73]">{entry.answer}</p>
            </article>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-[#a19aaa]">Saved only in this browser.</p>
      </div>
    )}
  </div>;
}

function FocusBubble() {
  const reduceMotion = useReducedMotion();
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState("focus");

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds((value) => {
      if (value <= 1) { setRunning(false); return 0; }
      return value - 1;
    }), 1000);
    return () => clearInterval(timer);
  }, [running]);

  const setTimerMode = (next) => {
    setRunning(false);
    setMode(next);
    setSeconds(next === "focus" ? 25 * 60 : next === "short" ? 5 * 60 : 15 * 60);
  };

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return <div className="text-center">
    <p className="mx-auto mb-4 max-w-md text-sm leading-relaxed text-[#89958e]">
      A little protected time for one thing at a time. Begin whenever you feel ready.
    </p>
    <div role="group" aria-label="Choose a focus timer" className="mx-auto flex w-fit rounded-full border border-[#e7ebe5] bg-[#f7f8f5] p-1">
      {[["focus", "Focus · 25"], ["short", "Short rest · 5"], ["long", "Long rest · 15"]].map(([key, label]) => <button key={key} type="button" aria-pressed={mode === key} onClick={() => setTimerMode(key)} className={`rounded-full px-3.5 py-2 text-xs font-medium transition sm:px-4 ${mode === key ? "bg-white text-[#526c5e] shadow-sm" : "text-[#859188] hover:text-[#526c5e]"}`}>{label}</button>)}
    </div>
    <div className="mx-auto mt-3 h-[410px] max-h-[58vh] max-w-[500px]">
      <CrystalizedBallFull preset="frost" running={running} paused={reduceMotion} size={0.68} interactive={false} className="mx-auto">
        <div>
          <div aria-live="off" className="font-serif text-5xl text-[#5d6c65]">{mins}:{secs}</div>
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#89988e]">{running ? "one breath at a time" : "rest here for a moment"}</p>
        </div>
      </CrystalizedBallFull>
    </div>
    <div className="mt-5 flex justify-center gap-3">
      <button type="button" onClick={() => setRunning((value) => !value)} className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#526c5e] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#40584c]" aria-label={running ? "Pause timer" : "Start timer"}>{running ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}{running ? "Pause" : "Begin"}</button>
      <button type="button" onClick={() => { setRunning(false); setSeconds(mode === "focus" ? 25 * 60 : mode === "short" ? 5 * 60 : 15 * 60); }} className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e5e9e3] bg-white text-[#718078] transition hover:bg-[#f7f8f5]" aria-label="Reset timer"><RotateCcw size={17} /></button>
    </div>
  </div>;
}

function NatureSoundscapes({ scene, onSceneChange, soundEnabled, onSoundChange, audioError }) {
  const selectedSoundscape = soundscapes.find((soundscape) => soundscape.key === scene);
  const audioAvailable = Boolean(selectedSoundscape?.audio);

  return <div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {soundscapes.map(({ key, emoji, label, description }) => {
        const selected = scene === key;
        return (
          <button
            type="button"
            key={key}
            onClick={() => onSceneChange(selected ? "none" : key)}
            aria-pressed={selected}
            className={`rounded-2xl border p-4 text-left transition sm:p-5 ${
              selected
                ? "border-[#a9bbad] bg-[#eef3ed] text-[#40594b] shadow-sm"
                : "border-[#e9ede7] bg-white/80 text-[#62736a] hover:border-[#d8e2d8] hover:bg-white"
            }`}
          >
            <span className="text-2xl">{emoji}</span>
            <span className="mt-3 flex items-center justify-between gap-2 font-serif text-lg">
              {label}
            </span>
            <span className="mt-1 block text-xs leading-relaxed text-[#8b9990]">{description}</span>
          </button>
        );
      })}
    </div>
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e9ede7] bg-white/65 px-4 py-3">
      <div>
        <p className="text-sm font-medium text-[#52645a]">Sound is optional</p>
        {(scene === "none" || audioAvailable) && (
          <p className="mt-0.5 text-xs text-[#929e95]">
            {scene === "none"
              ? "Choose a scene to start listening."
              : soundEnabled
                ? "Ambient audio is playing. Use the button to pause it."
                : "Use the button to play ambient audio."}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onSoundChange(!soundEnabled)}
        disabled={scene === "none" || !audioAvailable}
        aria-pressed={soundEnabled}
        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
          soundEnabled ? "bg-[#526c5e] text-white" : "border border-[#dfe6de] bg-white text-[#65786b]"
        }`}
      >
        {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        {soundEnabled ? "Pause sound" : "Play sound"}
      </button>
      {audioError && <p role="status" className="w-full text-xs text-[#966d62]">{audioError}</p>}
    </div>
    <p className="mt-3 text-center text-[11px] text-[#a1aaa2]">Visual ambience works without sound. Choose a scene again to turn it off.</p>
  </div>;
}

function AmbientEffects({ scene }) {
  if (scene === "none") return null;

  let particles;
  if (scene === "rain") {
    particles = Array.from({ length: 70 }).map((_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-((i * 0.13) % 2)}s`, animationDuration: `${0.7 + (i % 5) * 0.12}s` }} />);
  } else if (scene === "forest") {
    particles = Array.from({ length: 38 }).map((_, i) => <i key={i} style={{ left: `${(i * 43) % 100}%`, animationDelay: `${-((i * 0.31) % 8)}s`, animationDuration: `${7 + (i % 6)}s`, color: ["#a5b68b", "#c6a879", "#d8b69d", "#8fab87"][i % 4] }} />);
  } else if (scene === "sea") {
    particles = Array.from({ length: 86 }).map((_, i) => <i key={i} style={{ left: `${(i * 29) % 100}%`, animationDelay: `${-((i * 0.19) % 8)}s`, animationDuration: `${4.5 + (i % 5)}s` }} />);
  } else if (scene === "fireplace") {
    particles = Array.from({ length: 32 }).map((_, i) => <i key={i} style={{ left: `${(i * 31) % 100}%`, animationDelay: `${-((i * 0.37) % 5)}s`, animationDuration: `${5 + (i % 5) * 1.2}s`, width: `${3 + (i % 3) * 2}px`, height: `${3 + (i % 3) * 2}px` }} />);
  } else if (scene === "snow") {
    particles = Array.from({ length: 48 }).map((_, i) => <i key={i} style={{ left: `${(i * 43) % 100}%`, animationDelay: `${-((i * 0.53) % 12)}s`, animationDuration: `${9 + (i % 7) * 1.5}s`, width: `${4 + (i % 4) * 2}px`, height: `${4 + (i % 4) * 2}px` }} />);
  } else if (scene === "night") {
    particles = Array.from({ length: 45 }).map((_, i) => <i key={i} style={{ left: `${(i * 47) % 100}%`, top: `${(i * 29) % 82}%`, animationDelay: `${-((i * 0.41) % 4)}s`, animationDuration: `${2.5 + (i % 4)}s` }} />);
  } else {
    particles = Array.from({ length: 24 }).map((_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${20 + ((i * 23) % 75)}%`, animationDelay: `${-((i * 0.61) % 6)}s`, animationDuration: `${4 + (i % 5) * 1.3}s` }} />);
  }

  return <>
    <div className={`ambient-backdrop ${scene}-backdrop`} aria-hidden="true" />
    <div className={`ambient-effect ${scene}-effect`} aria-hidden="true">
      {scene === "fireplace" && <span className="fire-glow" />}
      {particles}
    </div>
  </>;
}

export default function SoulSync() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState("mood");
  const [scene, setScene] = useState("none");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [audioError, setAudioError] = useState("");
  const audioRef = useRef(null);
  const meta = featureMeta[active];
  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  };
  const playAudio = async (audioSource) => {
    setAudioError("");
    stopAudio();
    const audio = new Audio(audioSource);
    audio.preload = "auto";
    audio.loop = true;
    audio.volume = 0.55;
    audioRef.current = audio;
    try {
      await audio.play();
      if (audioRef.current === audio) setSoundEnabled(true);
    } catch {
      if (audioRef.current !== audio) return;
      stopAudio();
      setSoundEnabled(false);
      setAudioError("Audio could not start. Check your device volume and try again.");
    }
  };
  const changeScene = (nextScene) => {
    stopAudio();
    setSoundEnabled(false);
    setAudioError("");
    setScene(nextScene);
    const audioSource = soundscapes.find((soundscape) => soundscape.key === nextScene)?.audio;
    if (audioSource) void playAudio(audioSource);
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
    };
  }, []);

  const changeSound = (enabled) => {
    setAudioError("");
    if (!enabled) {
      stopAudio();
      setSoundEnabled(false);
      return;
    }

    const audioSource = soundscapes.find((soundscape) => soundscape.key === scene)?.audio;
    if (!audioSource) return;
    void playAudio(audioSource);
  };

  const panels = {
    mood: <MoodCalendar />,
    letter: <FutureLetter />,
    midnight: <MidnightThoughts />,
    soundscapes: (
      <NatureSoundscapes
        scene={scene}
        onSceneChange={changeScene}
        soundEnabled={soundEnabled}
        onSoundChange={changeSound}
        audioError={audioError}
      />
    ),
    focus: <FocusBubble />,
  };

  return (
    <main className="relative isolate min-h-[calc(100vh-64px)] overflow-hidden bg-[#f6f7f2] text-[#52645a]">
      <style>{`
        .ambient-backdrop { position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden; }
        .ambient-effect { position:fixed;inset:0;z-index:20;pointer-events:none;overflow:hidden; }
        .rain-backdrop { background:linear-gradient(180deg,rgba(183,204,221,.06),rgba(183,204,221,.16)); }
        .rain-effect i { position:absolute;top:-15%;width:1.5px;height:76px;background:linear-gradient(transparent,rgba(92,137,171,.68));box-shadow:0 0 3px rgba(109,151,181,.25);transform:rotate(8deg);animation-name:rainFall;animation-timing-function:linear;animation-iteration-count:infinite; }
        @keyframes rainFall { to { transform:translateY(125vh) rotate(8deg); } }
        .forest-backdrop { background:linear-gradient(180deg,rgba(196,210,177,.035),rgba(196,210,177,.10)); }
        .forest-effect i { position:absolute;top:-8%;width:11px;height:7px;border-radius:70% 20% 70% 20%;background:currentColor;box-shadow:0 0 12px rgba(121,145,107,.10);animation-name:leafFall;animation-timing-function:linear;animation-iteration-count:infinite; }
        @keyframes leafFall { 0% { transform:translate3d(0,-10vh,0) rotate(0deg); } 25% { transform:translate3d(38px,25vh,0) rotate(100deg); } 55% { transform:translate3d(-26px,65vh,0) rotate(220deg); } 100% { transform:translate3d(34px,115vh,0) rotate(380deg); } }
        .sea-backdrop { background:linear-gradient(180deg,rgba(177,211,220,.08),rgba(125,181,195,.14)); }
        .sea-backdrop::after { content:"";position:absolute;width:180px;height:180px;right:-50px;bottom:-90px;border-radius:50%;background:rgba(255,236,185,.14);box-shadow:0 0 70px rgba(255,236,185,.24); }
        .sea-effect i { position:absolute;bottom:-24px;width:24px;height:24px;border:1px solid rgba(105,158,174,.55);border-radius:50%;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.88) 0 8%,rgba(210,239,244,.58) 22%,rgba(176,220,228,.26) 58%,rgba(255,255,255,.12));box-shadow:0 0 14px rgba(116,177,192,.35);animation-name:seaBubble;animation-timing-function:ease-out;animation-iteration-count:infinite; }
        .sea-effect i:nth-child(3n) { width:12px;height:12px; }
        .sea-effect i:nth-child(3n+1) { width:34px;height:34px; }
        @keyframes seaBubble { 0% { transform:translateY(0) scale(.6);opacity:0 } 15% {opacity:.65} 100% { transform:translateY(-105vh) scale(1.25);opacity:0 } }
        .fireplace-backdrop { background:linear-gradient(180deg,rgba(245,198,150,.025),rgba(213,140,91,.12)); }
        .fire-glow { position:absolute;inset:48% 0 0;background:radial-gradient(ellipse at 50% 100%,rgba(244,163,99,.13),transparent 68%);animation:fireGlow 3.8s ease-in-out infinite alternate; }
        .fire-effect i { position:absolute; bottom:-8%; border-radius:50%; background:radial-gradient(circle,#fff4c4 0 12%,#ffc77f 35%,rgba(240,142,75,.22) 70%,transparent 100%); box-shadow:0 0 14px rgba(255,183,112,.38); animation-name:emberRise; animation-timing-function:ease-out; animation-iteration-count:infinite; }
        @keyframes fireGlow { from { opacity:.35;transform:scaleX(.92) } to { opacity:.9;transform:scaleX(1.08) } }
        @keyframes emberRise { 0% { transform:translate3d(0,0,0) scale(.7);opacity:0 } 18% { opacity:.75 } 100% { transform:translate3d(24px,-110vh,0) scale(1.3);opacity:0 } }
        .snow-backdrop { background:linear-gradient(180deg,rgba(220,233,241,.09),rgba(195,216,226,.14)); }
        .snow-effect i { position:absolute;top:-8%;border:1px solid rgba(112,151,176,.38);border-radius:50%;background:rgba(228,243,250,.9);box-shadow:0 0 10px rgba(128,176,199,.44);animation-name:snowFall;animation-timing-function:linear;animation-iteration-count:infinite; }
        @keyframes snowFall { 0% { transform:translate3d(0,-8vh,0);opacity:0 } 12% { opacity:.8 } 100% { transform:translate3d(36px,115vh,0);opacity:0 } }
        .night-backdrop { background:linear-gradient(180deg,rgba(111,126,164,.045),rgba(129,137,168,.10)); }
        .night-backdrop::after { content:"";position:absolute;top:12%;right:12%;width:90px;height:90px;border-radius:50%;background:radial-gradient(circle at 35% 35%,rgba(255,255,235,.52),rgba(236,232,201,.12) 68%,transparent 70%);box-shadow:0 0 50px rgba(236,232,201,.12); }
        .night-effect i { position:absolute;width:4px;height:4px;border-radius:50%;background:rgba(109,123,158,.76);box-shadow:0 0 9px rgba(137,151,187,.68);animation-name:starTwinkle;animation-timing-function:ease-in-out;animation-iteration-count:infinite; }
        @keyframes starTwinkle { 0%,100% { opacity:.22; transform:scale(.75) } 50% { opacity:.95; transform:scale(1.3) } }
        .meadow-backdrop { background:linear-gradient(180deg,rgba(205,220,186,.025),rgba(173,199,155,.12)); }
        .meadow-effect i { position:absolute; width:7px;height:7px;border-radius:50%;background:#e8e99e;box-shadow:0 0 9px 2px rgba(231,232,148,.58),0 0 24px rgba(221,232,151,.36);animation-name:fireflyDrift;animation-timing-function:ease-in-out;animation-iteration-count:infinite; }
        @keyframes fireflyDrift { 0%,100% { transform:translate3d(0,0,0);opacity:.18 } 50% { transform:translate3d(12px,-16px,0);opacity:.9 } }
        @media (prefers-reduced-motion: reduce) { .ambient-effect i, .ambient-effect .fire-glow { animation:none !important; } }
      `}</style>
      <AmbientEffects scene={scene} />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {createElement(motion.div, {
          animate: reduceMotion ? undefined : { y: [0, -12, 0], x: [0, 5, 0] },
          transition: { duration: 12, repeat: Infinity },
          className: "absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#dce9df]/65 blur-3xl",
        })}
        <motion.div animate={reduceMotion ? undefined : { y: [0, 12, 0] }} transition={{ duration: 15, repeat: Infinity }} className="absolute -right-24 top-20 h-80 w-80 rounded-full bg-[#e8e1eb]/55 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 lg:px-8">
        <motion.header
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 grid items-center gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12"
        >
          <div className="py-2">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e4e9e2] bg-white/75 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#77897d] shadow-sm">
              <Sparkles size={13} /> A little space for you
            </div>
            <h1 className="max-w-2xl font-serif text-4xl leading-[1.12] tracking-tight text-[#354b41] sm:text-5xl lg:text-[3.6rem]">
              Come back to yourself.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#7d8b81] sm:text-base">
              A quiet corner to check in, write things down, or simply take a breath. There’s no goal to reach and no perfect way to feel.
            </p>
            <p className="mt-5 text-xs font-medium text-[#929d94]">
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </p>
          </div>

          <div className="relative overflow-hidden rounded-[28px] border border-white bg-white/75 p-5 shadow-[0_18px_55px_rgba(83,105,90,.08)] backdrop-blur sm:p-6">
            <div aria-hidden="true" className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-[#e8efe7] opacity-70 blur-2xl" />
            <div className="relative flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#edf3ec] text-[#61796a]">
                <Heart size={19} />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8c9b8f]">A gentle reminder</p>
                <p className="mt-2 font-serif text-xl leading-snug text-[#4c6254]">You can take this one moment at a time.</p>
                <p className="mt-2 text-xs leading-relaxed text-[#8c9b8f]">Choose a small practice below, or just stay here for a breath.</p>
              </div>
            </div>
            <div className="relative mt-5 flex items-center justify-between border-t border-[#edf0ea] pt-4 text-[11px] text-[#89978d]">
              <span>5 gentle spaces</span>
              <span className="flex items-center gap-1.5"><LockKeyhole size={12} /> Saved on this device</span>
            </div>
          </div>
        </motion.header>

        <div className="grid items-start gap-4 lg:grid-cols-[250px_1fr] lg:gap-5">
          <aside className="rounded-[26px] border border-[#e7ebe4] bg-white/75 p-3 shadow-[0_12px_36px_rgba(83,105,90,.05)] backdrop-blur">
            <div className="px-3 pb-3 pt-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#9aa59d]">Your quiet practices</p>
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
              {Object.entries(featureMeta).map(([key, item]) => {
                const Icon = item.icon;
                const selected = key === active;
                return (
                  <button
                    type="button"
                    key={key}
                    onClick={() => setActive(key)}
                    aria-pressed={selected}
                    className={`flex min-h-[58px] items-center gap-2.5 rounded-2xl border px-2.5 py-2.5 text-left transition sm:gap-3 sm:px-3 ${
                      selected
                        ? "border-[#dfe8de] bg-[#f1f5ef] shadow-sm"
                        : "border-transparent hover:border-[#edf0ea] hover:bg-[#fafbf8]"
                    }`}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#64796b]"
                      style={{ background: `${item.color}88` }}
                    >
                      <Icon size={17} strokeWidth={1.8} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-semibold leading-snug text-[#53665a] sm:text-xs">{item.title}</span>
                      <span className="mt-0.5 hidden text-[10px] leading-snug text-[#99a39b] sm:block">{item.eyebrow}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 border-t border-[#edf0ea] px-3 pt-3 text-[10px] leading-relaxed text-[#a0aaa2]">
              Take what helps. Leave the rest for another day.
            </p>
          </aside>

          <motion.section
            layout
            id="soulsync-panel"
            className="min-h-[520px] rounded-[28px] border border-white bg-white/85 p-4 shadow-[0_18px_55px_rgba(83,105,90,.07)] backdrop-blur sm:p-6 lg:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#edf0ea] pb-4 sm:mb-6 sm:pb-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#94a095]">{meta.eyebrow}</p>
                <h2 className="mt-1 font-serif text-2xl text-[#3d5448] sm:text-[1.7rem]">{meta.title}</h2>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#f1f5ef] text-[#62796a]">
                <meta.icon size={19} strokeWidth={1.7} />
              </span>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: reduceMotion ? 0 : 0.2 }}
              >
                {panels[active]}
              </motion.div>
            </AnimatePresence>
          </motion.section>
        </div>
      </div>
    </main>
  );
}
