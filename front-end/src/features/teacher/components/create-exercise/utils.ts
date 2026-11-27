import type { CreateExerciseDTO } from "@/shared/types/CreateExerciseDTO";
import type { CreateQuestionDTO } from "@/shared/types/CreateQuestionDTO";
import type { QuestionConfigDTO } from "@/shared/types/QuestionConfigDTO";
import type { QuestionType } from "@/shared/types/QuestionType";
import {
  getDisplayModeLabel,
  getQuestionTypeLabel,
} from "@/features/teacher/components/exercise-edit/utils";
import type {
  ExerciseFormState,
  QuestionForm,
  QuestionOptionForm,
} from "./types";

export function createTempId(prefix: string) {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function trimOrUndefined(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function parseAnswers(value: string) {
  return value
    .split(/[\n,]/)
    .map((answer) => answer.trim())
    .filter(Boolean);
}

export function createOption(
  overrides: Partial<QuestionOptionForm> = {},
): QuestionOptionForm {
  return {
    tempId: createTempId("option"),
    optionText: "",
    isCorrect: false,
    feedback: undefined,
    matchPair: undefined,
    order: 0,
    correctPosition: undefined,
    ...overrides,
  };
}

export function createQuestion(
  type: QuestionType,
  index: number,
  totalPoints: number,
): QuestionForm {
  const baseQuestion: QuestionForm = {
    tempId: createTempId("question"),
    type,
    questionText: "",
    explanation: "",
    imageUrl: undefined,
    videoUrl: undefined,
    points: Math.max(1, Math.floor(totalPoints / Math.max(index + 1, 1))),
    order: index,
    isRequired: true,
    config: {},
    options: [],
  };

  if (type === "TRUE_FALSE") {
    baseQuestion.options = [
      createOption({ optionText: "Verdadeiro" }),
      createOption({ optionText: "Falso" }),
    ];
  }

  if (type === "MULTIPLE_CHOICE_SINGLE" || type === "MULTIPLE_CHOICE_MULTIPLE") {
    baseQuestion.options = [createOption(), createOption()];
  }

  if (type === "ORDERING") {
    baseQuestion.options = [
      createOption({ isCorrect: true, correctPosition: 1 }),
      createOption({ isCorrect: true, correctPosition: 2 }),
    ];
  }

  if (type === "MATCHING") {
    baseQuestion.options = [
      createOption({ isCorrect: true, matchPair: "" }),
      createOption({ isCorrect: true, matchPair: "" }),
    ];
  }

  if (type === "FILL_BLANKS") {
    baseQuestion.config = { acceptableAnswers: [], caseSensitive: false };
  }

  return normalizeQuestion(baseQuestion, index);
}

export function normalizeQuestions(questions: QuestionForm[]) {
  return questions.map((question, index) => normalizeQuestion(question, index));
}

function normalizeQuestion(question: QuestionForm, index: number): QuestionForm {
  return {
    ...question,
    order: index,
    options: question.options.map((option, optionIndex) => ({
      ...option,
      order: optionIndex,
      isCorrect:
        question.type === "ORDERING" || question.type === "MATCHING"
          ? true
          : option.isCorrect,
      correctPosition:
        question.type === "ORDERING" ? optionIndex + 1 : option.correctPosition,
    })),
  };
}

export function swapItems<T>(items: T[], firstIndex: number, secondIndex: number) {
  const nextItems = [...items];
  const firstItem = nextItems[firstIndex];
  nextItems[firstIndex] = nextItems[secondIndex];
  nextItems[secondIndex] = firstItem;
  return nextItems;
}

function buildQuestionConfig(question: QuestionForm) {
  const config: QuestionConfigDTO = {};

  if (question.type === "FILL_BLANKS") {
    const acceptableAnswers =
      question.config?.acceptableAnswers?.filter((answer) => answer.trim()) ?? [];

    if (acceptableAnswers.length > 0) {
      config.acceptableAnswers = acceptableAnswers;
    }

    if (question.config?.caseSensitive) {
      config.caseSensitive = true;
    }
  }

  if (
    (question.type === "MULTIPLE_CHOICE_MULTIPLE" || question.type === "MATCHING") &&
    question.config?.partialCredit
  ) {
    config.partialCredit = true;
  }

  return Object.keys(config).length > 0 ? config : undefined;
}

function buildQuestionOptions(question: QuestionForm) {
  if (question.type === "ESSAY" || question.type === "FILL_BLANKS") {
    return [];
  }

  return question.options.map((option, index) => ({
    optionText: option.optionText.trim(),
    isCorrect:
      question.type === "ORDERING" || question.type === "MATCHING"
        ? true
        : option.isCorrect,
    feedback: trimOrUndefined(option.feedback),
    order: index,
    matchPair: trimOrUndefined(option.matchPair),
    correctPosition:
      question.type === "ORDERING" ? index + 1 : option.correctPosition,
  }));
}

export function mapQuestionToDTO(question: QuestionForm, index: number): CreateQuestionDTO {
  return {
    type: question.type,
    questionText: question.questionText.trim(),
    explanation: trimOrUndefined(question.explanation),
    imageUrl: trimOrUndefined(question.imageUrl),
    videoUrl: trimOrUndefined(question.videoUrl),
    points: question.points,
    order: index,
    isRequired: question.isRequired ?? true,
    config: buildQuestionConfig(question),
    options: buildQuestionOptions(question),
  };
}

export function buildExercisePayload(
  form: ExerciseFormState,
  questions: QuestionForm[],
  lessonId: number,
): CreateExerciseDTO {
  return {
    title: form.title.trim(),
    description: trimOrUndefined(form.description),
    instructions: trimOrUndefined(form.instructions),
    lessonId,
    totalPoints: form.totalPoints,
    passingScore: form.passingScore,
    timeLimit: form.timeLimit === "" ? undefined : form.timeLimit,
    maxAttempts: form.maxAttempts,
    shuffleQuestions: form.shuffleQuestions,
    shuffleOptions: form.shuffleOptions,
    showCorrectAnswers: form.showCorrectAnswers,
    showScore: form.showScore,
    allowReview: form.allowReview,
  
    availableFrom: trimOrUndefined(form.availableFrom),
    availableUntil: trimOrUndefined(form.availableUntil),
    questions: questions.map((question, index) => mapQuestionToDTO(question, index)),
  };
}

export function formatDateTimeDisplay(value?: string) {
  if (!value) {
    return "Não definido";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export function getAvailabilityStatusLabel(
  form: Pick<ExerciseFormState, "availableFrom" | "availableUntil">,
) {
  const hasAvailableFrom = Boolean(trimOrUndefined(form.availableFrom));
  const hasAvailableUntil = Boolean(trimOrUndefined(form.availableUntil));

  if (!hasAvailableFrom && !hasAvailableUntil) {
    return "Disponível imediatamente";
  }

  if (hasAvailableFrom) {
    return "Agendado";
  }

  return "Com encerramento definido";
}

export function getStepMessage(step: 0 | 1 | 2) {
  if (step === 0) {
    return "Defina o objetivo e as regras do exercicio.";
  }

  if (step === 1) {
    return "Monte as questões e confira a distribuicao de pontos.";
  }

  return "Revise o conteudo final antes de salvar.";
}

export function formatValidationErrors(errors: Array<{ message: string }>) {
  const visibleErrors = errors.slice(0, 3).map((error) => error.message);
  const baseMessage = visibleErrors.join(" | ");

  if (errors.length <= 3) {
    return baseMessage;
  }

  return `${baseMessage} | mais ${errors.length - 3} erro(s)`;
}

export function supportsQuestionOptions(type: QuestionType) {
  return [
    "MULTIPLE_CHOICE_SINGLE",
    "MULTIPLE_CHOICE_MULTIPLE",
    "TRUE_FALSE",
    "ORDERING",
    "MATCHING",
  ].includes(type);
}

export function isSingleChoiceQuestion(type: QuestionType) {
  return type === "MULTIPLE_CHOICE_SINGLE" || type === "TRUE_FALSE";
}

export { getDisplayModeLabel, getQuestionTypeLabel };