"use client";

import AtomModelIcon from "@/components/AtomModelIcon";
import ClientOnly from "@/components/ClientOnly";
import ChoiceView from "@/components/quiz/ChoiceView";
import OrderField from "@/components/quiz/OrderField";
import QuizCard from "@/components/quiz/QuizCard";
import { useQuiz } from "@/components/quiz/useQuiz";
import { EMPTY_MODEL_ANSWERS, correctModelExercise, generateModelExercise } from "@/lib/atomic-models";

export default function ModelsQuiz() {
  return (
    <ClientOnly>
      <Quiz />
    </ClientOnly>
  );
}

function Quiz() {
  const { exercise, answers, setAnswer, correction, checked, check, next } = useQuiz({
    moduleId: "models",
    generate: generateModelExercise,
    emptyAnswers: EMPTY_MODEL_ANSWERS,
    correct: correctModelExercise,
  });

  if (exercise.kind === "order") {
    return (
      <QuizCard
        prompt={<p className="text-lg">{exercise.prompt}</p>}
        correction={correction}
        complete={answers.order.length === exercise.items.length}
        onCheck={check}
        onNext={next}
      >
        <OrderField
          label="El teu ordre"
          items={exercise.items}
          value={answers.order}
          onChange={(order) => setAnswer("order", order)}
          disabled={checked}
        />
      </QuizCard>
    );
  }

  return (
    <QuizCard
      prompt={
        <ChoiceView
          exercise={exercise}
          value={answers.choice}
          onChange={(id) => setAnswer("choice", id)}
          checked={checked}
          Visual={AtomModelIcon}
        />
      }
      correction={correction}
      complete={answers.choice !== null}
      onCheck={check}
      onNext={next}
    >
      {null}
    </QuizCard>
  );
}
