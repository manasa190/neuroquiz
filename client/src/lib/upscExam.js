export const UPSC_GS_MARKING_SCHEME = "upsc-prelims-gs-v1";

export function scoreUpscPrelims(questions, answers, marking = {}) {
  const marksForCorrect = marking.correctMarks ?? 2;
  const penaltyForWrong = marking.wrongPenalty ?? 2 / 3;
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;

  questions.forEach((question, index) => {
    if (answers[index] === undefined) {
      unanswered += 1;
    } else if (answers[index] === question.correct) {
      correct += 1;
    } else {
      wrong += 1;
    }
  });

  const total = questions.length;
  return {
    correct,
    wrong,
    unanswered,
    score: Number((correct * marksForCorrect - wrong * penaltyForWrong).toFixed(2)),
    maxScore: total * marksForCorrect,
    accuracy: correct + wrong ? Math.round((correct / (correct + wrong)) * 100) : 0,
  };
}
