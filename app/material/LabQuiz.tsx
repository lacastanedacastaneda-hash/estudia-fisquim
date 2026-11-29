"use client";

import ClientOnly from "@/components/ClientOnly";
import LabIcon from "@/components/LabIcon";
import ChoiceView from "@/components/quiz/ChoiceView";
import QuizCard from "@/components/quiz/QuizCard";
import { useQuiz } from "@/components/quiz/useQuiz";
import { EMPTY_LAB_ANSWERS, correctLabExercise, generateLabExercise } from "@/lib/lab-material";

export default function LabQuiz() {
  return (
    <ClientOnly>
      <Quiz />
    </ClientOnly>
  );
}

function Quiz() {
  const { exercise, answers, setAnswer, correction, checked, check, next } = useQuiz({
    moduleId: "material",
    generate: generateLabExercise,
    emptyAnswers: EMPTY_LAB_ANSWERS,
    correct: correctLabExercise,
  });

  return (
    <QuizCard
      prompt={
        <ChoiceView
          exercise={exercise}
          value={answers.choice}
          onChange={(id) => setAnswer("choice", id)}
          checked={checked}
          Visual={LabIcon}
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
