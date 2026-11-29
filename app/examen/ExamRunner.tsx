"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ClientOnly from "@/components/ClientOnly";
import { ExamContext, type ExamHooks } from "@/components/quiz/ExamContext";
import {
  EXAM_BLUEPRINT,
  EXAM_MINUTES,
  EXAM_SECONDS,
  buildExamPlan,
  formatClock,
  secondsLeft,
  summarizeExam,
  type ExamResult,
} from "@/lib/exam";
import { addAttempt, useExamHistory } from "@/lib/exam-history";
import { MODULES } from "@/lib/modules";
import { formatNumber } from "@/lib/notation";
import ConfigQuiz from "../configuracio/ConfigQuiz";
import FormulationQuiz from "../formulacio/FormulationQuiz";
import IonsQuiz from "../ions/IonsQuiz";
import IsotopesQuiz from "../isotops/IsotopesQuiz";
import LabQuiz from "../material/LabQuiz";
import MassQuiz from "../massa/MassQuiz";
import ModelsQuiz from "../models/ModelsQuiz";
import PictogramQuiz from "../pictogrames/PictogramQuiz";
import { Quiz as PeriodicQuiz } from "../taula/TaulaApp";

const QUIZZES: Record<string, () => React.JSX.Element> = {
  formulacio: FormulationQuiz,
  pictogrames: PictogramQuiz,
  material: LabQuiz,
  models: ModelsQuiz,
  taula: () => (
    <ClientOnly>
      <PeriodicQuiz />
    </ClientOnly>
  ),
  ions: IonsQuiz,
  isotops: IsotopesQuiz,
  massa: MassQuiz,
  configuracio: ConfigQuiz,
};

const titleOf = (moduleId: string) => MODULES.find((m) => m.id === moduleId)?.title ?? moduleId;
const hrefOf = (moduleId: string) => MODULES.find((m) => m.id === moduleId)?.href ?? "/";

type Running = { plan: string[]; index: number; results: ExamResult[]; startedAt: number };
type Done = { plan: string[]; results: ExamResult[]; seconds: number; timedOut: boolean };

const card = "rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900";

export default function ExamRunner() {
  return (
    <ClientOnly>
      <Exam />
    </ClientOnly>
  );
}

function Exam() {
  const [running, setRunning] = useState<Running | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [now, setNow] = useState(0);
  const runningRef = useRef<Running | null>(null);

  const update = useCallback((next: Running | null) => {
    runningRef.current = next;
    setRunning(next);
  }, []);

  const finish = useCallback(
    (timedOut: boolean) => {
      const r = runningRef.current;
      if (!r) return;
      const seconds = Math.min(EXAM_SECONDS, Math.floor((Date.now() - r.startedAt) / 1000));
      const summary = summarizeExam(r.plan, r.results);
      addAttempt({
        date: new Date().toISOString(),
        correct: summary.correct,
        total: summary.total,
        grade: summary.grade,
        seconds,
      });
      update(null);
      setDone({ plan: r.plan, results: r.results, seconds, timedOut });
    },
    [update],
  );

  function start() {
    const startedAt = Date.now();
    setNow(startedAt);
    setDone(null);
    update({ plan: buildExamPlan(), index: 0, results: [], startedAt });
  }

  // Cronòmetre: una vegada per segon, i tanca l'examen quan s'acaba el temps.
  const isRunning = running !== null;
  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      const r = runningRef.current;
      if (r && secondsLeft(r.startedAt, t) === 0) finish(true);
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning, finish]);

  const index = running?.index ?? 0;
  const isLast = running ? index + 1 >= running.plan.length : false;
  const hooks = useMemo<ExamHooks>(
    () => ({
      onResult: (moduleId, correction) => {
        const r = runningRef.current;
        if (r) update({ ...r, results: [...r.results, { moduleId, correction }] });
      },
      onNext: () => {
        const r = runningRef.current;
        if (!r) return;
        if (r.index + 1 >= r.plan.length) finish(false);
        else update({ ...r, index: r.index + 1 });
      },
      nextLabel: isLast ? "Acaba l'examen" : "Pregunta següent",
    }),
    [isLast, update, finish],
  );

  if (running) {
    const moduleId = running.plan[index];
    const Question = QUIZZES[moduleId];
    const left = secondsLeft(running.startedAt, now);
    return (
      <div className="space-y-4">
        <div className={`${card} flex items-center justify-between gap-3`}>
          <div>
            <p className="text-xs uppercase tracking-wide text-zinc-500">Pregunta</p>
            <p className="text-lg font-semibold tabular-nums">
              {index + 1} / {running.plan.length}
            </p>
          </div>
          <p className="text-center text-sm text-zinc-500">{titleOf(moduleId)}</p>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wide text-zinc-500">Temps</p>
            <p
              className={`text-lg font-semibold tabular-nums ${left <= 300 ? "text-red-600 dark:text-red-400" : ""}`}
              aria-label={`Queden ${formatClock(left)}`}
            >
              {formatClock(left)}
            </p>
          </div>
        </div>

        <div
          className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={running.plan.length}
          aria-valuenow={index}
        >
          <div className="h-full bg-blue-600" style={{ width: `${(index / running.plan.length) * 100}%` }} />
        </div>

        <ExamContext.Provider value={hooks}>
          <Question key={index} />
        </ExamContext.Provider>

        <button
          type="button"
          onClick={() => {
            if (window.confirm("Vols acabar l'examen ara? Les preguntes sense respondre comptaran com a errors.")) {
              finish(false);
            }
          }}
          className="w-full rounded-lg px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          Acaba l&apos;examen ara
        </button>
      </div>
    );
  }

  if (done) return <Results done={done} onRestart={start} />;
  return <Intro onStart={start} />;
}

function Intro({ onStart }: { onStart: () => void }) {
  const { attempts, clear } = useExamHistory();
  const total = EXAM_BLUEPRINT.reduce((n, b) => n + b.count, 0);

  return (
    <div className="space-y-6">
      <div className={`${card} space-y-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300`}>
        <p>
          Un examen de <strong>{total} preguntes</strong> barrejades de tots els temes, amb un cronòmetre de{" "}
          <strong>{EXAM_MINUTES} minuts</strong> (com a l&apos;examen real). Cada pregunta es corregeix a l&apos;acte
          i al final veus la nota i el que has de repassar.
        </p>
        <ul className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
          {EXAM_BLUEPRINT.map((b) => (
            <li key={b.moduleId} className="flex justify-between gap-2">
              <span>{titleOf(b.moduleId)}</span>
              <span className="tabular-nums text-zinc-500">{b.count}</span>
            </li>
          ))}
        </ul>
        <p className="text-zinc-500">Els exercicis d&apos;aquest examen no compten als marcadors dels temes.</p>
      </div>

      <button
        type="button"
        onClick={onStart}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700"
      >
        Comença l&apos;examen
      </button>

      {attempts.length > 0 && (
        <section className={card} aria-label="Intents anteriors">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Els teus últims intents</h2>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Vols esborrar l'historial d'exàmens?")) clear();
              }}
              className="rounded-lg px-2 py-1 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              Esborra
            </button>
          </div>
          <ul className="mt-2 divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
            {attempts.map((a) => (
              <li key={a.date} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="text-zinc-500">
                  {new Date(a.date).toLocaleString("ca-ES", { dateStyle: "short", timeStyle: "short" })}
                </span>
                <span className="tabular-nums">
                  {a.correct} / {a.total} · <strong>{formatNumber(a.grade, 1)}</strong> · {formatClock(a.seconds)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Results({ done, onRestart }: { done: Done; onRestart: () => void }) {
  const summary = summarizeExam(done.plan, done.results);
  const failed = done.results.filter((r) => !r.correction.ok);
  const unanswered = summary.total - summary.answered;
  const weakModules = summary.byModule.filter((m) => m.correct < m.total);
  const pass = summary.grade >= 5;

  return (
    <div className="space-y-6">
      <div className={`${card} text-center`}>
        {done.timedOut && <p className="mb-2 text-sm font-medium text-red-600 dark:text-red-400">S&apos;ha acabat el temps.</p>}
        <p className="text-sm text-zinc-500">Nota</p>
        <p className={`text-5xl font-bold tabular-nums ${pass ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
          {formatNumber(summary.grade, 1)}
        </p>
        <p className="mt-1 tabular-nums text-zinc-600 dark:text-zinc-400">
          {summary.correct} encerts de {summary.total} · {formatClock(done.seconds)}
        </p>
        {unanswered > 0 && (
          <p className="mt-1 text-sm text-zinc-500">
            {unanswered === 1 ? "1 pregunta sense respondre" : `${unanswered} preguntes sense respondre`} (compten com a error).
          </p>
        )}
      </div>

      <section className={card} aria-label="Resultat per tema">
        <h2 className="font-semibold">Per temes</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {summary.byModule.map((m) => (
            <li key={m.moduleId} className="flex justify-between gap-2">
              <span>{titleOf(m.moduleId)}</span>
              <span
                className={`tabular-nums font-medium ${
                  m.correct === m.total ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"
                }`}
              >
                {m.correct} / {m.total}
              </span>
            </li>
          ))}
        </ul>
        {weakModules.length > 0 && (
          <div className="mt-3 border-t border-zinc-200 pt-3 text-sm dark:border-zinc-800">
            <p className="font-medium">Repassa:</p>
            <ul className="mt-1 flex flex-wrap gap-2">
              {weakModules.map((m) => (
                <li key={m.moduleId}>
                  <Link
                    href={hrefOf(m.moduleId)}
                    className="inline-block rounded-full bg-blue-50 px-3 py-1 text-blue-700 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300"
                  >
                    {titleOf(m.moduleId)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {failed.length > 0 && (
        <section className="space-y-3" aria-label="Preguntes fallades">
          <h2 className="font-semibold">Preguntes fallades</h2>
          {failed.map((r, i) => (
            <details key={i} className={card}>
              <summary className="cursor-pointer font-medium">
                {titleOf(r.moduleId)}
                <span className="ml-2 text-sm font-normal text-zinc-500">
                  {r.correction.fields
                    .filter((f) => !f.ok)
                    .map((f) => f.label)
                    .join(", ")}
                </span>
              </summary>
              <ul className="mt-3 space-y-1 text-sm">
                {r.correction.fields.map((f) => (
                  <li key={f.label} className="flex flex-wrap gap-x-2">
                    <span className={f.ok ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}>
                      {f.ok ? "✓" : "✗"}
                    </span>
                    <span className="font-medium">{f.label}:</span>
                    <span>{f.given}</span>
                    {!f.ok && <span className="text-zinc-500">(correcte: {f.expected})</span>}
                  </li>
                ))}
              </ul>
              <ol className="mt-3 list-decimal space-y-1 rounded-lg bg-zinc-50 p-3 pl-8 text-sm dark:bg-zinc-950">
                {r.correction.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </details>
          ))}
        </section>
      )}

      <button
        type="button"
        onClick={onRestart}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700"
      >
        Torna a fer l&apos;examen
      </button>
    </div>
  );
}
