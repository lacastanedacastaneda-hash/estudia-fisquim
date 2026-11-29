import { describe, expect, it } from "vitest";
import { EXAM_BLUEPRINT, EXAM_SECONDS, buildExamPlan, formatClock, secondsLeft, summarizeExam } from "./exam";
import { parseHistory } from "./exam-history";
import { MODULES } from "./modules";

const ok = (moduleId: string, good: boolean) => ({
  moduleId,
  correction: { ok: good, fields: [], steps: [] },
});

describe("EXAM_BLUEPRINT", () => {
  it("only uses available modules, once each, and adds up to 20 questions", () => {
    const ids = EXAM_BLUEPRINT.map((b) => b.moduleId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(MODULES.find((m) => m.id === id)?.available).toBe(true);
    expect(EXAM_BLUEPRINT.reduce((n, b) => n + b.count, 0)).toBe(20);
  });
});

describe("buildExamPlan", () => {
  it("follows the blueprint and avoids the same topic twice in a row", () => {
    for (let i = 0; i < 300; i++) {
      const plan = buildExamPlan();
      expect(plan).toHaveLength(20);
      for (const b of EXAM_BLUEPRINT) expect(plan.filter((id) => id === b.moduleId)).toHaveLength(b.count);
      plan.forEach((id, j) => {
        if (j > 0) expect(id).not.toBe(plan[j - 1]);
      });
    }
  });
});

describe("summarizeExam", () => {
  it("counts correct answers per module and treats unanswered questions as wrong", () => {
    const plan = ["a", "b", "a", "b"];
    const s = summarizeExam(plan, [ok("a", true), ok("b", false), ok("a", true)]);
    expect(s).toMatchObject({ correct: 2, total: 4, answered: 3, grade: 5 });
    expect(s.byModule).toEqual([
      { moduleId: "a", correct: 2, total: 2 },
      { moduleId: "b", correct: 0, total: 2 },
    ]);
  });

  it("rounds the grade to one decimal", () => {
    expect(summarizeExam(Array(3).fill("a"), [ok("a", true)]).grade).toBe(3.3);
    expect(summarizeExam([], []).grade).toBe(0);
  });
});

describe("clock", () => {
  it("formats mm:ss", () => {
    expect(formatClock(0)).toBe("00:00");
    expect(formatClock(65)).toBe("01:05");
    expect(formatClock(3600)).toBe("60:00");
    expect(formatClock(-4)).toBe("00:00");
  });

  it("counts down and never goes below zero", () => {
    expect(secondsLeft(1000, 1000)).toBe(EXAM_SECONDS);
    expect(secondsLeft(0, 61_500)).toBe(EXAM_SECONDS - 61);
    expect(secondsLeft(0, EXAM_SECONDS * 1000 + 5000)).toBe(0);
  });
});

describe("parseHistory", () => {
  it("ignores invalid data", () => {
    expect(parseHistory("not json")).toEqual([]);
    expect(parseHistory('{"a":1}')).toEqual([]);
    const good = { date: "2026-11-29T10:00:00.000Z", correct: 14, total: 20, grade: 7, seconds: 1800 };
    expect(parseHistory(JSON.stringify([good, { date: 3 }, null]))).toEqual([good]);
  });
});
