import type { RouteObject } from "react-router";
import { Navigate } from "react-router";
import { StudentDashboard } from "@/features/student/pages/StudentDashboard";
import { StudentLayout } from "@/features/student/components/StudentLayout";
import Settings from "@/features/settings/pages/Settings";
import { AvailableCourses } from "@/features/student/pages/AvailableCourses";
import { StudentCourses } from "@/features/student/pages/StudentCourses";
import { StudentLessons } from "@/features/student/pages/StudentLessons";
import { StudentModule } from "@/features/student/pages/StudentModule";
import { StudentVideoViewer } from "@/features/student/pages/StudentVideoViewer";
import { StudentExerciseDetails } from "@/features/student/pages/StudentExerciseDetails";
import { StudentExerciseAttempt } from "@/features/student/pages/StudentExerciseAttempt";
import { PomodoroPage } from "@/features/student/pages/PomodoroPage";
import { UnderDevelopmentPage } from "@/shared/components/common/UnderDevelopmentPage";
import { TutorPage } from "@/features/student/pages/TutorPage";

export const StudentRoutes: RouteObject[] = [
  {
    element: <StudentLayout />,
    path: "/student",
    children: [
      {
        index: true,
        element: <Navigate to="dashboard" replace />,
      },
      {
        path: "dashboard",
        element: <StudentDashboard />,
      },
      {
        path: "my-courses",
        element: <StudentCourses />,
      },
      {
        path: "my-courses/:courseId/modules",
        element: <StudentModule />,
      },
      {
        path: "my-courses/:courseId/modules/:moduleId/lessons",
        element: <StudentLessons />,
      },
      {
        path: "my-courses/:courseId/modules/:moduleId/lessons/:lessonId/videos/:videoId/watch",
        element: <StudentVideoViewer />,
      },
      {
        path: "my-courses/:courseId/modules/:moduleId/lessons/:lessonId/exercises/:exerciseId",
        element: <StudentExerciseDetails />,
      },
      {
        path: "my-courses/:courseId/modules/:moduleId/lessons/:lessonId/exercises/:exerciseId/attempts/:attemptId",
        element: <StudentExerciseAttempt />,
      },
      {
        path: "settings",
        element: <Settings />,
      },
      {
        path: "available-courses",
        element: <AvailableCourses />,
      },
      {
        path: "tasks",
        element: (
          <UnderDevelopmentPage
            title="Tarefas e prazos"
            backPath="/student/dashboard"
          />
        ),
      },
      {
        path: "schedule",
        element: (
          <UnderDevelopmentPage
            title="Cronograma"
            backPath="/student/dashboard"
          />
        ),
      },
      {
        path: "focus",
        element: <PomodoroPage />,
      },
      {
        path: "tutor",
        element: <TutorPage />,
      },
      {
        path: "analytics",
        element: (
          <UnderDevelopmentPage
            title="Desempenho"
            backPath="/student/dashboard"
          />
        ),
      },
      {
        path: "help",
        element: (
          <UnderDevelopmentPage title="Ajuda" backPath="/student/dashboard" />
        ),
      },
    ],
  },
];
