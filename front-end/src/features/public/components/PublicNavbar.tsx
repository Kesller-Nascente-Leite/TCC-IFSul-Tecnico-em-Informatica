import { useState } from "react";
import { Menu, X, Moon, Sun } from "lucide-react";
import { useTheme } from "@/app/providers/ThemeContext";
import { Button } from "react-aria-components";
import { useNavigate } from "react-router";
import { ThemeLogo } from "@/shared/components/common/ThemeLogo";

interface PublicNavbarProps {
  onMenuClick?: () => void;
}

export default function PublicNavbar({ onMenuClick }: PublicNavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <nav
      className="fixed left-0 right-0 top-0 z-50 w-full border-b border-border/80 bg-surface/90 shadow-sm shadow-black/5 backdrop-blur-xl"
      role="navigation"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/35 to-transparent" />
      <div className="mx-auto w-full max-w-9xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex shrink-0 items-center gap-3">
            <div className="rounded-2xl p-1.5">
              <ThemeLogo
                className="h-auto max-w-10 sm:max-w-12"
                alt="Logo"
              />
            </div>
            <span className="whitespace-nowrap text-lg font-semibold tracking-tight text-text-primary sm:text-xl">
              Estuda Fácil
            </span>
          </div>

          <div className="hidden shrink-0 items-center gap-4 rounded-full border border-border/80 bg-surface-secondary/70 px-2 py-1.5 shadow-sm md:flex lg:gap-8">
            <Button
              onClick={toggleTheme}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl p-2.5 text-text-secondary outline-none transition-all hover:bg-primary/10 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/30"
              aria-label={isDark ? "Modo claro" : "Modo escuro"}
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </Button>
            <Button
              className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 outline-none transition-all hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-xl focus-visible:ring-2 focus-visible:ring-primary/30"
              onClick={() => {
                navigate("/login");
              }}
            >
              Começar
            </Button>
          </div>

          <div className="flex shrink-0 items-center md:hidden">
            <Button
              className="cursor-pointer rounded-xl p-2.5 text-text-secondary outline-none transition-all hover:bg-bg-main hover:text-text-primary focus-visible:ring-2 focus-visible:ring-primary/30"
              onClick={() => {
                if (onMenuClick) {
                  onMenuClick();
                } else {
                  setIsOpen(!isOpen);
                }
              }}
              aria-expanded={isOpen}
              aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </Button>
          </div>
        </div>
      </div>

      <div
        className={`${isOpen ? "block" : "hidden"} md:hidden w-full border-b border-border/80 bg-surface/95 shadow-xl shadow-black/10 backdrop-blur-xl animate-in slide-in-from-top duration-300`}
        id="mobile-menu"
      >
        <div className="space-y-1 px-4 pb-6 pt-3 sm:px-6">
          <div className="mb-3 rounded-2xl border border-border/70 bg-bg-main/80 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-text-secondary">
              Acesso rápido
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              Ajuste o tema ou entre na plataforma em segundos.
            </p>
          </div>

          <div className="pt-4 space-y-3">
            <Button
              onClick={toggleTheme}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-border bg-surface px-5 py-3 text-base font-semibold text-text-primary shadow-sm outline-none transition-all hover:-translate-y-0.5 hover:border-primary/20 hover:bg-primary/5"
            >
              {isDark ? (
                <>
                  <Sun size={18} />
                  Modo claro
                </>
              ) : (
                <>
                  <Moon size={18} />
                  Modo escuro
                </>
              )}
            </Button>
            <Button
              onClick={() => navigate("/register")}
              className="w-full cursor-pointer rounded-2xl bg-primary px-5 py-3 text-base font-semibold text-white shadow-lg shadow-primary/20 outline-none transition-all hover:-translate-y-0.5 hover:bg-primary-hover"
            >
              Começar agora
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}