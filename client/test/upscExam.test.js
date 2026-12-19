import test from "node:test";
import assert from "node:assert/strict";
import { scoreUpscPrelims } from "../src/lib/upscExam.js";
import {
  upscCurrentAffairsQuestions,
  upscPrelimsGSQuestions,
} from "../src/assets/dataset/upsc-data.js";

test("scores correct, incorrect, and unanswered UPSC prelims responses", () => {
  const questions = [{ correct: 1 }, { correct: 0 }, { correct: 2 }];
  const result = scoreUpscPrelims(questions, { 0: 1, 1: 2 });

  assert.deepEqual(result, {
    correct: 1,
    wrong: 1,
    unanswered: 1,
    score: 1.33,
    maxScore: 6,
    accuracy: 50,
  });
});

test("does not penalize unanswered questions or divide accuracy by them", () => {
  const result = scoreUpscPrelims(
    [{ correct: 0 }, { correct: 1 }, { correct: 2 }],
    { 0: 0 },
  );

  assert.equal(result.score, 2);
  assert.equal(result.unanswered, 2);
  assert.equal(result.accuracy, 100);
});

test("returns zero accuracy for an entirely unanswered assessment", () => {
  const result = scoreUpscPrelims([{ correct: 0 }], {});

  assert.equal(result.score, 0);
  assert.equal(result.accuracy, 0);
});

test("GS Paper I pool provides 100 unique GS questions without CSAT", () => {
  const questions = Object.values(upscPrelimsGSQuestions).flat();

  assert.ok(questions.length >= 100);
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);
  assert.ok(questions.every((question) => question.subject !== "csat"));
});

test("dated current-affairs questions link to their published source", () => {
  const questions = Object.values(upscCurrentAffairsQuestions).flat();

  assert.ok(questions.length > 0);
  assert.ok(questions.every((question) => question.sourceDate && question.url));
});
