"use client";

import ClientOnly from "@/components/ClientOnly";
import PictogramIcon from "@/components/PictogramIcon";
import ChoiceView from "@/components/quiz/ChoiceView";
import QuizCard from "@/components/quiz/QuizCard";
import { useQuiz } from "@/components/quiz/useQuiz";
import {
  EMPTY_PICTOGRAM_ANSWERS,
  correctPictogramExercise,
  generatePictogramExercise,
} from "@/lib/pictograms";

export default function PictogramQuiz() {
  return (
    <ClientOnly>
      <Quiz />
    </ClientOnly>
  );
}

function Quiz() {
  const { exercise, answers, setAnswer, correction, checked, check, next } = useQuiz({
    moduleId: "pictogrames",
    generate: generatePictogramExercise,
    emptyAnswers: EMPTY_PICTOGRAM_ANSWERS,
    correct: correctPictogramExercise,
  });

  return (
    <QuizCard
      prompt={
        <ChoiceView
          exercise={exercise}
          value={answers.choice}
          onChange={(id) => setAnswer("choice", id)}
          checked={checked}
          Visual={PictogramIcon}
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
