import type { Metadata } from "next";
import ExamGate from "./ExamGate";
import ExamRunner from "./ExamRunner";

export const metadata: Metadata = {
  title: "Examen simulat",
};

export default function ExamPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Examen simulat</h1>
      <ExamGate>
        <ExamRunner />
      </ExamGate>
    </div>
  );
}
