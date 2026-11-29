# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

**estudia-fisquim** is a study web app for a Física i Química exam for 3r d'ESO (Catalunya). The UI is in **Catalan** and must work well on mobile. There is no backend: the app is a static export, and progress is stored in `localStorage`.

Modules (each has a short explanation, random exercises with step-by-step correction, and a score counter):

1. Pictogrames de seguretat: the 9 GHS pictograms with the textbook's names (name, meaning, precaution, drawing, example products) — **implemented** (`/pictogrames`)
2. Material de laboratori: the 29 instruments of the textbook page, in book order (name, use, task, drawing) — **implemented** (`/material`)
3. Formulació inorgànica: name ↔ formula for oxides, hydrides and binary salts, systematic and Stock nomenclature — **implemented** (`/formulacio`)
4. Models atòmics: Dalton, Thomson, Rutherford, Bohr, Schrödinger (drawing, scientist, description, year, features, chronological order) — **implemented** (`/models`)
5. Taula periòdica interactiva + quiz — **implemented** (`/taula`)
6. Ions (anions/cations) — **implemented** (`/ions`)
7. Isòtops (ᴬ_Z X → protons, neutrons, electrons) — **implemented** (`/isotops`)
8. Massa atòmica i molecular (weighted isotope average, abundances from average, molecular mass) — **implemented** (`/massa`)
9. Configuració electrònica (shells and subshells, for elements and ions) — **implemented** (`/configuracio`)
10. Examen simulat: 20 mixed questions from all modules, 60-minute timer, grade, per-topic results and review of failed questions, last attempts in `localStorage` — **implemented** (`/examen`)

Extra module (not in the exam topic list): **Conversió d'unitats** (`/unitats`) — prefixes, time, derived magnitudes, squared/cubic units and litres, from the textbook's "Múltiples i submúltiples" pages. **Implemented**, but not in the simulated exam blueprint.

Extra module: **Dissolucions i concentració** (`/dissolucions`) — two subsections from textbook unit 9: "Les dissolucions" (solut, dissolvent, solubilitat, diluïda/concentrada/saturada) and "La concentració" (%m, %V, g/L, solving for any unknown). Theory is written for a 14-year-old. **Implemented**, not in the exam blueprint. Same page layout as `/unitats` (chips + one coloured section at a time, `lib/solutions.ts`, shared `components/Frac.tsx`); questions carry their own prompt and step-by-step text, built at generation time.

Home page layout: four big sections defined by `GROUPS` in `lib/modules.ts`, each module has a `group`. **Recorda!** (light blue): `/recorda`, three subsections (mètode científic, com fer un problema, com fer un gràfic; no quiz). **Teoria** (green): content to know/memorise (pictogrames, material, formulació, models, taula, "Les dissolucions"). **Pràctica** (fuchsia, the complement of green): what appears in the exam as problems or calculations (ions, isòtops, massa, configuració, "Les dissolucions" exercises, unitats, "La concentració"). **Examen** (indigo): the simulated exam on its own, outside Pràctica. A card's `href` can end in `#section` (e.g. `/dissolucions#concentracio`); pages with sections read it with `useHashSection` (`lib/hash-section.ts`). `/dissolucions` is one page shown by three cards (Teoria, and two in Pràctica); card ids must be unique (`dissolucions-practica`). When adding a module, give it a `group`.

The numbering follows the exam topic list (items 1–9) the student has to know ("i tot lo del parcial" is covered by the simulated exam).

The module list and each module's `available` flag are in `lib/modules.ts`; the home page renders from it.

## Stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript
- `output: "export"` in `next.config.ts` → `npm run build` writes static HTML/JS to `out/`. Don't re-enable `cacheComponents`/`partialPrefetching`; they're incompatible with export mode. Anything needing a server (route handlers with dynamic data, server actions, `next/image` default loader) won't work.
- Tailwind CSS v4 — no `tailwind.config.*`; theme in `app/globals.css`, wired in through the Turbopack CSS loader rule in `next.config.ts`. Dark mode follows `prefers-color-scheme` via `dark:` variants.
- npm. Path alias `@/*` → repo root.

## Commands

```bash
npm run dev     # dev server at http://localhost:3000
npm run build   # static export to out/ (also type-checks; needs internet for Google Fonts)
npm run lint    # ESLint (flat config in eslint.config.mjs)
npm test        # Vitest, single run
npm run test:watch                    # Vitest in watch mode
npx vitest run lib/mass.test.ts       # one test file
npx vitest run -t "parseFormula"      # tests whose name matches
```

Tests live next to the logic as `lib/<module>.test.ts` and cover only the pure `lib/` code (no React, no DOM). When changing a module's logic or data, add or update cases there; the generators are tested by running thousands of random exercises against invariants.

## Architecture

Each module follows the same split:

- `lib/<module>.ts` — pure logic, no React: `generate…(previous?)` returns a random exercise (different from the previous one), and `correct…(exercise, answers)` returns a `Correction` (`ok`, per-field results, step-by-step explanation strings in Catalan) built with `field`/`makeCorrection` from `lib/exercise.ts`. Answers are kept as raw input strings and parsed here. Keep logic here so it can be tested without the UI (`lib/<module>.test.ts`).
- `app/<module>/page.tsx` — server component: metadata, the explanation text, `<ScoreBoard moduleId=…>`, and the quiz.
- `app/<module>/<Module>Quiz.tsx` — client component. Wraps its content in `<ClientOnly>` (random exercises must only be generated in the browser, or the prerendered HTML won't match on hydration), uses `useQuiz({ moduleId, generate, emptyAnswers, correct })` for state and scoring, and renders a `QuizCard` (prompt, Comprova/Següent button, correction panel) with inputs from `components/quiz/fields.tsx`.

To add a module: write `lib/<module>.ts` following this shape, add the two `app/<module>/` files, and add the entry (with `available: true`) to `lib/modules.ts`. The order in `MODULES` is the order on the home page.

Multiple-choice modules (pictogrames, material, models) share a second split:

- `lib/choice.ts` — `ChoiceExercise` (prompt, optional `visual` drawing id, `imageOptions` when the options are drawings, `options`, `correctId`, `steps`), `buildOptions` (correct + distinct distractors, shuffled), `generateDifferent` (never repeats the previous `key`), `correctChoiceExercise`, `shuffle`. Each module's `lib/<module>.ts` holds its data array and a generator that picks a question kind.
- `components/quiz/ChoiceView.tsx` renders the prompt, the drawing and the options (text or drawings) and highlights the correct/wrong option after checking; it takes the module's SVG component as `Visual`. `components/quiz/OrderField.tsx` is the tap-to-order input used by the chronological-order question in `/models`.
- Drawings are hand-written SVG components: `components/PictogramIcon.tsx`, `components/LabIcon.tsx`, `components/AtomModelIcon.tsx` (switch on the id; they use `currentColor`, so they follow dark mode — the pictograms are always white with a red border). Check them by rendering to PNG after editing; there is no test for them.
- The pictogram and lab-material names come from photos of the student's textbook (e.g. «Encenedor Bunsen», «Toxicitat aguda», «Perjudicial per al medi ambient»); keep them as printed there. The textbook page has no uses, so the `use`/`task` texts are written from standard lab knowledge and should be checked against class notes.
- Keep the data unambiguous: two items must not share the same example/use text (tests check uniqueness), because wrong distractors would otherwise be arguable.

Unit conversion (`/unitats`):

- One page with 5 subsections (`UNIT_SECTIONS` in `lib/units.ts`: prefixos, temps, derivades, superior, capacitat). `app/unitats/UnitsApp.tsx` (client) has the chips to switch section, each section's theory (`THEORY`) and its own colour (`COLORS`, full Tailwind class strings so they are detected); the quiz is remounted per section (`key={active}`) and all sections share one scoreboard (`unitats`).
- `lib/units.ts` — units are parsed from text (`parseCompound("mm·cg/s")`) into prefix + base unit + power; each base has a dimension and a factor (litre = 1e-3 m³, h = 3600 s…), so `convertValue(value, from, to)` works for any compound unit. Exercise pairs per section are lists/generators of unit strings; a candidate is kept only if the answer is "nice" (1e-4 … 1e10, ≤ 6 significant digits, so no repeating decimals). Kinds: `convert`, `pool` (swimming pool in litres), `prefix` (multiple choice). Answers are parsed by `parseNumber` (comma/dot, spaces, `1,5e-3`, `1,5·10⁻³`); `formatQuantity` is the Catalan display (thin spaces from 5 digits, scientific notation for extremes). Steps are generated from the unit pairs, not written by hand.
- To add a conversion, add the pair of unit strings to the section's list; the tests check dimensions, readable answers and that every exercise has a resolution.

Simulated exam (`/examen`):

- `lib/exam.ts` — `EXAM_BLUEPRINT` (questions per module, must only use available modules and add up to 20), `buildExamPlan`, `summarizeExam` (unanswered questions count as wrong), clock helpers. `lib/exam-history.ts` — last 10 attempts in `localStorage` (`fisquim:exams:v1`).
- `app/examen/ExamRunner.tsx` renders each question with the module's own quiz component (`QUIZZES` map). It works through `components/quiz/ExamContext.tsx`: inside the provider, `useQuiz` does **not** record to the module scoreboard and does **not** generate a new exercise — it calls `onResult(moduleId, correction)` and `onNext()` instead, and `QuizCard` shows the context's `nextLabel`. A new module that uses `useQuiz` + `QuizCard` can join the exam by adding its quiz component to `QUIZZES` and an entry to `EXAM_BLUEPRINT`. `TaulaApp.tsx` exports its `Quiz` for this.

Shared pieces:

- `lib/progress.ts` — `useScore(moduleId)` returns `{ score, record(ok), reset }`. It's a `useSyncExternalStore` over one `localStorage` key (`fisquim:progress:v1`, JSON map of module id → `{correct, total}`). Storage failures fall back to in-memory state. `useQuiz` already calls `record`.
- `lib/notation.ts` — plain-text chemistry notation: `ionSymbol` (Ca²⁺), `isotopeText` (³⁷₁₇Cl), `formatCharge` (2+, −), `chargeValue` (+2, −1), super/subscript helpers. `components/IsotopeNotation.tsx` renders ᴬ_Z X with stacked numbers for prompts.
- `lib/periodic-table.ts` — all 118 elements (symbol, Catalan name, mass, usual valences/oxidation numbers in `VALENCES`). A test checks that these valences agree with the ion charges in `lib/elements.ts` and the cation/anion data in `lib/formulation.ts`; change them together. Group, period, category and broad type (metall / no metall / semimetall / gas noble) are **computed from Z**, not stored; lanthanides and actinides have `group: null`. Use `articled(name)` for Catalan articles in sentences ("el ferro", "l'or", "de la plata") and `normalizeName` to compare typed names (ignores accents, case and the `l·l` middle dot).
- `lib/elements.ts` — the subset used by exercise modules, with common ion charges (`ions`, empty if none) and real isotope mass numbers (`isotopes`). Names and symbols must match `lib/periodic-table.ts`.
- `components/PeriodicTable.tsx` — clickable 18-column grid (scrolls horizontally on phones), used both to explore and as an answer input in the quiz (`selected`, `onSelect`, `marks` for correct/wrong cells).
- `lib/mass.ts` — besides the module logic, holds the atomic-mass table (`ATOMIC_MASS`, one decimal as in 3r ESO tables), natural isotope abundances, and `parseFormula` (counts atoms, handles parentheses: `Al2(SO4)3`). Formulas are stored as plain strings like `"Ca(OH)2"`; `formulaText` turns them into `Ca(OH)₂` for display.
- `lib/configuration.ts` — fills subshells in Moeller (Madelung) order with no exceptions, so exercises exclude Cr and Cu and only use ions that end with a noble-gas configuration (2, 10, 18, 36 electrons). `parseConfiguration` reads what students type: `1s2 2s2`, superscripts, no spaces (`1s22s2`), or a noble-gas core (`[Ne] 3s1`). Answers are accepted in any subshell order.
- `lib/formulation.ts` — `COMPOUNDS` is generated from cation/anion data (each cation lists **all** its usual oxidation numbers, which decides whether a Stock name needs a Roman numeral). Formulas come from crossing oxidation numbers and simplifying; names are generated, not stored, except the special hydrides (H₂O, NH₃, CH₄…). Systematic names show «monòxid» for oxides and no «mono» elsewhere, and accept both. `normalizeCompoundName` makes name comparison lenient (accents, case, `d'`/`de`, space before the parenthesis, `pentaòxid`/`pentòxid`); formulas are compared exactly, case-sensitive.
- `lib/exercise.ts` — `parseCount` for integers, `parseDecimal`/`isClose` for decimal answers (accepts comma or dot and a trailing unit like `u` or `%`).
- `lib/random.ts` — `randInt`, `pick`.

## Settings

Gear button at the top right (`components/SettingsMenu.tsx`, in the layout header). Settings live in `lib/settings.ts` (`useSettings`, `updateSettings`, localStorage key `fisquim:settings:v1`): **theme** (auto/light/dark), **card colour** and **exam on/off**. They are applied to `<html>`: class `dark`, `data-card="blau"`, `data-exam="off"`. An inline script in `app/layout.tsx` applies them before first paint (no flash), and `SettingsMenu` keeps them in sync. Dark mode is class-based (`@custom-variant dark` in `app/globals.css`), not `prefers-color-scheme`. Card backgrounds use the `bg-card` utility (CSS variable `--card`, see `globals.css`), **not** `bg-white dark:bg-zinc-900`; use `bg-card` for any new card or box. The home page's Examen section carries `data-exam-only` (hidden by CSS when the exam is off) and `/examen` is wrapped in `ExamGate`.

## Conventions

- All UI text is Catalan. Use proper chemistry notation: superscript charges (`Ca²⁺`, `Cl⁻`; see `lib/notation.ts`) and the real minus sign `−` (U+2212) in displayed text. Answer parsers should also accept the ASCII `-`.
- Numeric inputs use `type="text"` with `inputMode="numeric"` (`NumberField`) or `"decimal"` (`DecimalField`) for mobile keyboards. Display decimals with a comma (`formatNumber`/`formatFixed` in `lib/notation.ts`).
- The project owner communicates in Spanish; reply in Spanish.
