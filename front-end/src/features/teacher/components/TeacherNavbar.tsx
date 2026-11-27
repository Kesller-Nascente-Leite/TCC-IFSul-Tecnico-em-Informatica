/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { Menu, X, Bell, Search, LogOut, Moon, Sun } from "lucide-react";
import { useNavigate } from "react-router";
import { type AuthUser } from "@/features/auth/api/auth.api";
import { useTheme } from "@/app/providers/ThemeContext";
import { InputComponent } from "@/shared/components/ui/InputComponent";
import { Button } from "react-aria-components";
import { CourseTeacherApi } from "@/features/teacher/api/courseTeacher.api";
import { CourseEnrollmentApi } from "@/features/teacher/api/courseEnrollment.api";
import { normalizeDisplayName } from "@/shared/utils/normalizeDisplayName";

interface TeacherNavbarProps {
  onMenuClick: () => void;
  isSidebarOpen: boolean;
}

export default function TeacherNavbar({
  onMenuClick,
  isSidebarOpen,
}: TeacherNavbarProps) {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [pendingRequests, setPendingRequests] = useState(0);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
      } catch (e) {
        console.error("Erro ao fazer parse do usuário", e);
      }
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadPendingRequests = async () => {
      try {
        const coursesResponse = await CourseTeacherApi.listAllTeacherCourses();
        const courses = coursesResponse.data ?? [];
        const requestsByCourse = await Promise.all(
          courses
            .filter((course) => course.id)
            .map(async (course) => ({
              courseId: course.id!,
              requests: await CourseEnrollmentApi.listPendingRequests(course.id!),
            })),
        );
        const pendingCourses = requestsByCourse.filter(
          ({ requests }) => requests.data.length > 0,
        );

        if (isMounted) {
          setPendingRequests(
            pendingCourses.reduce((total, item) => total + item.requests.data.length, 0),
          );
        }
      } catch (error) {
        console.error("Erro ao carregar notificações de inscrição:", error);
      }
    };

    void loadPendingRequests();
    const intervalId = window.setInterval(() => void loadPendingRequests(), 30000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const handleLogout = async () => {
    setIsLoading(true);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("last_token_validation");
    localStorage.removeItem("refresh_token");
    setIsLoading(false);
    navigate("/", { state: { successMessage: "Você saiu com sucesso." } });
  };

  const getInitials = (name: string) => {
    if (!name) return "EF";
    const names = name.split(" ");
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return name[0].toUpperCase();
  };
  const displayName = normalizeDisplayName(user?.fullName);

  return (
    <nav
      className="sticky top-0 z-40 w-full bg-surface/80 backdrop-blur-md border-b border-border transition-all duration-300"
      role="navigation"
    >
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-4">
            <Button
              className="md:hidden p-2 -ml-2 text-text-secondary hover:text-primary hover:bg-primary/5 rounded-lg transition-colors focus:outline-hidden"
              onClick={onMenuClick}
              aria-label={isSidebarOpen ? "Fechar menu" : "Abrir menu"}
            >
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </Button>
          </div>

          <div className="hidden md:flex flex-1 max-w-lg mx-8 relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search
                size={18}
                className="text-text-secondary group-focus-within:text-primary transition-colors duration-200"
              />
            </div>
            <InputComponent
              type="text"
              autoComplete="off"
              className="block w-full pl-10 pr-4 py-2 bg-bg-main border border-transparent focus:bg-surface rounded-full text-sm text-text-primary placeholder-text-secondary focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 shadow-xs"
              placeholder="Buscar turmas, alunos..."
            />
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={() => {
                navigate("/teacher/notifications");
              }}
              className="relative rounded-full p-2 text-text-secondary transition-all duration-200 hover:bg-bg-main hover:text-text-primary"
              aria-label={
                pendingRequests > 0
                  ? `${pendingRequests} solicitacoes de inscricao pendentes`
                  : "Notificações"
              }
              title={
                pendingRequests > 0
                  ? `${pendingRequests} solicitacao(oes) de inscricao pendente(s)`
                  : "Nenhuma solicitacao pendente"
              }
            >
              <Bell size={20} />
              {pendingRequests > 0 && (
                <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-surface">
                  {pendingRequests > 99 ? "99+" : pendingRequests}
                </span>
              )}
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-main rounded-full transition-all duration-200"
              aria-label={isDark ? "Modo claro" : "Modo escuro"}
              title={isDark ? "Modo claro" : "Modo escuro"}
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div className="h-6 w-px bg-border/60 hidden sm:block"></div>

            <div className="flex items-center gap-3 pl-1">
              <div className="hidden md:flex flex-col items-end">
                <p className="text-sm font-semibold text-text-primary leading-none">
                  {displayName ?? "Professor"}
                </p>
                <p className="text-xs text-text-secondary mt-1">Online agora</p>
              </div>

              <div className="relative group cursor-pointer flex items-center gap-2">
                <div className="relative">
                  <div className="h-10 w-10 rounded-full bg-linear-to-br from-primary to-purple-600 p-0.5 shadow-sm">
                    <div className="h-full w-full rounded-full bg-surface flex items-center justify-center overflow-hidden">
                      {!imageError && user?.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={displayName ?? "Foto de perfil"}
                          className="h-full w-full object-cover"
                          onError={() => setImageError(true)}
                        />
                      ) : (
                        <span className="text-primary font-bold text-sm select-none">
                          {displayName ? getInitials(displayName) : "EF"}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 ring-2 ring-surface"></span>
                </div>

                <button
                  onClick={handleLogout}
                  disabled={isLoading}
                  className="p-2 text-text-secondary hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg transition-colors flex items-center justify-center"
                  title="Sair da conta"
                >
                  <LogOut size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
