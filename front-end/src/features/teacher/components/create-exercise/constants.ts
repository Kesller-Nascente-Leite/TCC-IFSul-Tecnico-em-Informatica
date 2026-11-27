import type { QuestionDisplayMode } from "@/shared/types/QuestionDisplayMode";
import type { QuestionTypeOption } from "./types";

export const STEPS: Array<{
  id: 1 | 2 | 3;
  label: string;
  description: string;
}> = [
  { id: 1, label: "Detalhes", description: "Nome, pontuacao e comportamento" },
  { id: 2, label: "Questões", description: "Monte o conteúdo e o gabarito" },
  { id: 3, label: "Revisão", description: "Confira tudo antes de salvar" },
];

export const QUESTION_TYPE_OPTIONS: QuestionTypeOption[] = [
  {
    value: "MULTIPLE_CHOICE_SINGLE",
    label: "Múltipla escolha",
    description: "Uma única resposta correta.",
  },
  {
    value: "MULTIPLE_CHOICE_MULTIPLE",
    label: "Múltipla resposta",
    description: "Mais de uma opção correta.",
  },
  {
    value: "TRUE_FALSE",
    label: "Verdadeiro ou falso",
    description: "Duas opções fixas para escolha rápida.",
  },
  {
    value: "ESSAY",
    label: "Dissertativa",
    description: "Resposta aberta com correção manual.",
  },
  {
    value: "FILL_BLANKS",
    label: "Preencher lacuna",
    description: "Defina respostas aceitas para correção automática.",
  },
  {
    value: "ORDERING",
    label: "Ordenacao",
    description: "A ordem da lista sera o gabarito.",
  },
  {
    value: "MATCHING",
    label: "Correspondencia",
    description: "Cada item recebe um par correspondente.",
  },
];

export const DISPLAY_MODE_OPTIONS: Array<{
  value: QuestionDisplayMode;
  label: string;
  description: string;
}> = [
  {
    value: "ALL_AT_ONCE",
    label: "Tudo na mesma tela",
    description: "O aluno ve todas as questões de uma vez.",
  },
  {
    value: "SEQUENTIAL",
    label: "Uma por vez",
    description: "Ideal para experiencias mais guiadas.",
  },
];