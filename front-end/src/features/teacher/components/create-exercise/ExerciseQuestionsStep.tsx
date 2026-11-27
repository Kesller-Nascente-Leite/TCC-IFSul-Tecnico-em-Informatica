import { CirclePlus, HelpCircle, Layers3 } from "lucide-react";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import { PointsSummary } from "@/features/teacher/components/PointsSummary";
import { QuestionEditorCard } from "@/features/teacher/components/exercise-edit/QuestionEditorCard";
import type { QuestionConfigDTO } from "@/shared/types/QuestionConfigDTO";
import type { QuestionOptionForm, QuestionForm } from "./types";

interface ExerciseQuestionsStepProps {
  questions: QuestionForm[];
  totalPoints: number;
  accentColor: string;
  onOpenQuestionTypeModal: () => void;
  onMoveQuestion: (tempId: string, direction: "up" | "down") => void;
  onUpdateQuestion: (tempId: string, updates: Partial<QuestionForm>) => void;
  onUpdateQuestionConfig: (
    tempId: string,
    updates: Partial<QuestionConfigDTO>,
  ) => void;
  onRemoveQuestion: (tempId: string) => void;
  onAddOption: (questionTempId: string) => void;
  onRemoveOption: (questionTempId: string, optionTempId: string) => void;
  onMoveOption: (
    questionTempId: string,
    optionTempId: string,
    direction: "up" | "down",
  ) => void;
  onUpdateOption: (
    questionTempId: string,
    optionTempId: string,
    updates: Partial<QuestionOptionForm>,
  ) => void;
  onToggleCorrect: (questionTempId: string, optionTempId: string) => void;
  onUpdateFillBlankAnswers: (questionTempId: string, value: string) => void;
}

export function ExerciseQuestionsStep({
  questions,
  totalPoints,
  accentColor,
  onOpenQuestionTypeModal,
  onMoveQuestion,
  onUpdateQuestion,
  onUpdateQuestionConfig,
  onRemoveQuestion,
  onAddOption,
  onRemoveOption,
  onMoveOption,
  onUpdateOption,
  onToggleCorrect,
  onUpdateFillBlankAnswers,
}: ExerciseQuestionsStepProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-1 rounded-2xl p-3" style={{ backgroundColor: "var(--color-surface-secondary)", color: accentColor }}>
            <Layers3 size={20} />
          </div>
          <div>
            <h2 className="text-2xl font-semibold" style={{ color: "var(--color-text-primary)" }}>
              Monte as questões
            </h2>
            <p className="mt-1 text-sm" style={{ color: "var(--color-text-secondary)" }}>
              Cada tipo de questao agora mostra apenas os campos realmente necessarios.
            </p>
          </div>
        </div>

        <ButtonComponent type="button" onClick={onOpenQuestionTypeModal} className="gap-2">
          <CirclePlus size={18} />
          Adicionar questao
        </ButtonComponent>
      </div>

      <PointsSummary questions={questions} totalPoints={totalPoints} accentColor={accentColor} />

      {questions.length === 0 ? (
        <div className="rounded-3xl border border-dashed p-8 text-center" style={{ backgroundColor: "var(--color-surface-secondary)", borderColor: "var(--color-border)" }}>
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: "var(--color-surface)", color: accentColor }}>
            <HelpCircle size={24} />
          </div>
          <h3 className="text-lg font-semibold" style={{ color: "var(--color-text-primary)" }}>
            Nenhuma questao adicionada ainda
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm" style={{ color: "var(--color-text-secondary)" }}>
            Escolha um tipo de questao para comecar. A tela ja prepara os campos mais importantes para voce.
          </p>
          <div className="mt-5 flex justify-center">
            <ButtonComponent type="button" onClick={onOpenQuestionTypeModal} className="gap-2">
              <CirclePlus size={18} />
              Criar primeira questao
            </ButtonComponent>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((question, index) => (
            <QuestionEditorCard
              key={question.tempId}
              question={question}
              index={index}
              accentColor={accentColor}
              canMoveUp={index > 0}
              canMoveDown={index < questions.length - 1}
              onMoveUp={() => onMoveQuestion(question.tempId, "up")}
              onMoveDown={() => onMoveQuestion(question.tempId, "down")}
              onUpdate={(updates) => onUpdateQuestion(question.tempId, updates)}
              onUpdateConfig={(updates) => onUpdateQuestionConfig(question.tempId, updates)}
              onRemove={() => onRemoveQuestion(question.tempId)}
              onAddOption={() => onAddOption(question.tempId)}
              onRemoveOption={(optionTempId) => onRemoveOption(question.tempId, optionTempId)}
              onMoveOption={(optionTempId, direction) => onMoveOption(question.tempId, optionTempId, direction)}
              onUpdateOption={(optionTempId, updates) => onUpdateOption(question.tempId, optionTempId, updates)}
              onToggleCorrect={(optionTempId) => onToggleCorrect(question.tempId, optionTempId)}
              onUpdateFillBlankAnswers={(value) => onUpdateFillBlankAnswers(question.tempId, value)}
            />
          ))}
        </div>
      )}
    </div>
  );
}