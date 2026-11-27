import type { QuestionType } from "@/shared/types/QuestionType";
import { ModalComponent } from "@/shared/components/ui/ModalComponent";

interface QuestionTypeOption {
  value: QuestionType;
  label: string;
  description: string;
}

const QUESTION_TYPE_OPTIONS: QuestionTypeOption[] = [
  {
    value: "MULTIPLE_CHOICE_SINGLE",
    label: "Multipla escolha",
    description: "Uma unica resposta correta.",
  },
  {
    value: "MULTIPLE_CHOICE_MULTIPLE",
    label: "Multipla resposta",
    description: "Mais de uma opção correta.",
  },
  {
    value: "TRUE_FALSE",
    label: "Verdadeiro ou falso",
    description: "Duas opções fixas para escolha rapida.",
  },
  {
    value: "ESSAY",
    label: "Dissertativa",
    description: "Resposta aberta com correcao manual.",
  },
  {
    value: "FILL_BLANKS",
    label: "Preencher lacuna",
    description: "Defina respostas aceitas para correcao automatica.",
  },
  {
    value: "ORDERING",
    label: "Ordenação",
    description: "A ordem da lista sera o gabarito.",
  },
  {
    value: "MATCHING",
    label: "Correspondencia",
    description: "Cada item recebe um par correspondente.",
  },
];

interface QuestionTypeModalProps {
  accentColor: string;
  onClose: () => void;
  onSelect: (type: QuestionType) => void;
}

export function QuestionTypeModal({
  accentColor,
  onClose,
  onSelect,
}: QuestionTypeModalProps) {
  return (
    <ModalComponent
      onClose={onClose}
      size="3xl"
      overlayClassName="bg-black/45 backdrop-blur-none"
      className="max-h-[90vh] overflow-y-auto rounded-3xl border p-4 sm:p-6"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
    >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3
              className="text-lg font-semibold sm:text-xl"
              style={{ color: "var(--color-text-primary)" }}
            >
              Escolha o tipo de questao
            </h3>
            <p
              className="mt-1 text-sm"
              style={{ color: "var(--color-text-secondary)" }}
            >
              A tela abre cada questao com os campos mais adequados ao tipo
              escolhido.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full border px-3 py-1 text-sm font-medium transition-opacity hover:opacity-75"
            style={{
              borderColor: "var(--color-border)",
              color: "var(--color-text-secondary)",
            }}
          >
            Fechar
          </button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {QUESTION_TYPE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onSelect(option.value)}
              className="rounded-2xl border p-4 text-left transition-transform hover:-translate-y-0.5"
              style={{
                backgroundColor: "var(--color-surface-secondary)",
                borderColor: "var(--color-border)",
              }}
            >
              <span
                className="inline-flex rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--color-surface)",
                  color: accentColor,
                }}
              >
                {option.label}
              </span>
              <p
                className="mt-3 text-sm"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {option.description}
              </p>
            </button>
          ))}
        </div>
    </ModalComponent>
  );
}
