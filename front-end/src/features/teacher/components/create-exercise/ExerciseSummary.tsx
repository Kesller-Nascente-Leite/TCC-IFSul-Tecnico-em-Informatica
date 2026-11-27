import { SummaryChip } from "@/features/teacher/components/exercise-edit/SummaryChip";

interface ExerciseSummaryProps {
  questionCount: number;
  totalQuestionPoints: number;
  passingScore: number;
  currentStepMessage: string;
  accentColor: string;
}

export function ExerciseSummary({
  questionCount,
  totalQuestionPoints,
  passingScore,
  currentStepMessage,
  accentColor,
}: ExerciseSummaryProps) {
  return (
    <section
      className="rounded-3xl border p-6 shadow-sm"
      style={{
        backgroundColor: "var(--color-surface)",
        borderColor: "var(--color-border)",
      }}
    >
      <h2
        className="text-sm font-semibold uppercase tracking-wide"
        style={{ color: "var(--color-text-secondary)" }}
      >
        Resumo rapido
      </h2>
      <div className="mt-5 grid grid-cols-3 gap-3">
        <SummaryChip label="Questões" value={questionCount.toString()} accentColor={accentColor} />
        <SummaryChip label="Pontos" value={totalQuestionPoints.toString()} accentColor={accentColor} />
        <SummaryChip label="Aprov." value={`${passingScore}%`} accentColor={accentColor} />
      </div>
      <p className="mt-4 text-sm" style={{ color: "var(--color-text-secondary)" }}>
        {currentStepMessage}
      </p>
    </section>
  );
}