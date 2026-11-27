import { useTheme } from "@/app/providers/ThemeContext";
import { ButtonComponent } from "@/shared/components/ui/ButtonComponent";
import type { CourseDTO } from "@/shared/types/CourseDTO";
import { BookOpen, CheckCircle2, Clock3, Users } from "lucide-react";

export interface CourseCardProps {
  course: CourseDTO;
  onEnroll: (courseId: number) => void;
  isEnrolling: boolean;
}

export function CourseCard({ course, onEnroll, isEnrolling }: CourseCardProps) {
  const { accentColor } = useTheme();

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
      <div
        className="h-1 w-full"
        style={{ backgroundColor: course.published ? accentColor : "var(--color-border)" }}
      />
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className="shrink-0 rounded-xl p-2.5"
            style={{ color: accentColor, backgroundColor: `${accentColor}15` }}
          >
            <BookOpen size={22} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold ${
                  course.published
                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                    : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                }`}
              >
                {course.published ? (
                  <CheckCircle2 size={12} />
                ) : (
                  <Clock3 size={12} />
                )}
                {course.published ? "Disponível" : "Em breve"}
              </span>
            </div>
            <h3 className="line-clamp-2 break-words text-base font-bold leading-snug text-text-primary sm:text-lg">
              {course.title}
            </h3>
            <p className="mt-1 flex min-w-0 items-center gap-1.5 text-sm text-text-secondary">
              <Users size={14} className="shrink-0" aria-hidden="true" />
              <span className="truncate">
                {course.teacherName ? `Prof. ${course.teacherName}` : "Professor"}
              </span>
            </p>
          </div>
        </div>

        <p className="mt-4 min-h-15 flex-1 line-clamp-3 break-words text-sm leading-relaxed text-text-secondary">
          {course.description?.trim() || "Este curso ainda não possui descrição."}
        </p>

        <div className="mt-4 border-t border-border pt-4">
          <ButtonComponent
            size="sm"
            fullWidth
            onPress={() => course.id && onEnroll(course.id)}
            isDisabled={!course.published || isEnrolling || !course.id}
            isLoading={isEnrolling}
            className="min-h-11"
          >
            {isEnrolling
              ? "Enviando solicitação..."
              : course.published
                ? "Solicitar inscrição"
                : "Inscrições em breve"}
          </ButtonComponent>
        </div>
      </div>
    </article>
  );
}
