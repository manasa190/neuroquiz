import { useState } from "react";
import { ArrowRight, BookOpenCheck, ExternalLink, RotateCcw } from "lucide-react";
import api from "../../lib/api.js";

export default function RevisionQueue({ reviews, onReviewed }) {
  const [selected, setSelected] = useState(null);
  const [answer, setAnswer] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const review = reviews[0];
  if (!review) {
    return (
      <div className="rounded-2xl border border-[#e3e5df] bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef2ed] text-[#456158]">
            <BookOpenCheck size={17} />
          </span>
          <div>
            <h3 className="font-semibold" style={{ color: "#20332f" }}>Spaced revision</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              No questions are due right now. Questions from your UPSC assessments enter this queue for scheduled review.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const checkAnswer = async () => {
    if (selected === null || saving) return;
    setSaving(true);
    setError("");
    try {
      const { data } = await api.post(
        `/api/revisions/${encodeURIComponent(review.questionId)}/review`,
        { selectedIndex: selected },
      );
      setAnswer(data.correct);
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          "Could not save this revision. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const goToNext = () => {
    onReviewed(review.questionId);
    setSelected(null);
    setAnswer(null);
  };

  return (
    <div className="rounded-2xl border border-[#e3e5df] bg-white p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a8845c]">
            Spaced revision · {reviews.length} due
          </p>
          <h3 className="mt-2 font-sans text-lg font-semibold" style={{ color: "#20332f" }}>
            Revisit a question
          </h3>
        </div>
        <span className="rounded-full bg-[#eef2ed] px-3 py-1 text-xs font-semibold capitalize text-[#456158]">
          {review.subject}
        </span>
      </div>

      <p className="mb-4 text-sm font-medium leading-relaxed text-slate-700">
        {review.question}
      </p>
      <div className="space-y-2">
        {review.options.map((option, index) => {
          const isCorrect = answer !== null && index === review.correctIndex;
          const isWrongPick = answer === false && index === selected;
          return (
            <button
              key={`${review.questionId}-${index}`}
              type="button"
              disabled={answer !== null}
              onClick={() => setSelected(index)}
              className={`w-full rounded-lg border px-3 py-2.5 text-left text-sm transition ${
                isCorrect
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : isWrongPick
                    ? "border-rose-300 bg-rose-50 text-rose-900"
                    : selected === index
                      ? "border-[#668477] bg-[#f0f3ef] text-slate-800"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span className="mr-2 font-semibold text-slate-400">
                {String.fromCharCode(65 + index)}.
              </span>
              {option}
            </button>
          );
        })}
      </div>

      {answer !== null && (
        <div className={`mt-4 rounded-lg p-3 text-sm ${answer ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
          <p className="font-semibold">{answer ? "Correct — review interval updated." : "Not quite. The correct answer is highlighted."}</p>
          {review.explanation && <p className="mt-1 leading-relaxed">{review.explanation}</p>}
          {review.sourceLabel && review.sourceUrl && (
            <a
              href={review.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 font-medium underline underline-offset-2"
            >
              {review.sourceDate
                ? `Source · ${review.sourceDate} · ${review.sourceLabel}`
                : `Suggested subject source: ${review.sourceLabel}`}{" "}
              <ExternalLink size={13} />
            </a>
          )}
        </div>
      )}

      {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
      <div className="mt-5 flex justify-end">
        {answer === null ? (
          <button
            type="button"
            disabled={selected === null || saving}
            onClick={checkAnswer}
            className="inline-flex items-center gap-2 rounded-lg bg-[#183936] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#244b45] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? <RotateCcw className="animate-spin" size={15} /> : null}
            Check answer
          </button>
        ) : (
          <button
            type="button"
            onClick={goToNext}
            className="inline-flex items-center gap-2 rounded-lg bg-[#183936] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#244b45]"
          >
            Next due question <ArrowRight size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
