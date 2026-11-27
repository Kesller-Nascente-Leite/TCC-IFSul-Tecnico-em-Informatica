import { useEffect } from "react";
import { X, Info, Home, Boxes, Banknote, CircleHelp } from "lucide-react";
import navData from "@/features/public/components/nav.public.json";
import { Button } from "react-aria-components";
import { Link } from "react-router";

export function PublicSidebar({
  isOpen,
  setIsOpen,
}: {
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
}) {
  // Fecha a sidebar ao pressionar a tecla Escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) =>
      e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [setIsOpen]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const IconMap: Record<string, any> = {
    Home: Home,
    Boxes: Boxes,
    BankNote: Banknote,
    CircleQuestionMark: CircleHelp,
  };
  return (
    <div>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/25 backdrop-blur-sm md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        id="sidebar"
        role="complementary"
        aria-label="Menu lateral"
        className={`fixed left-0 top-0 z-50 h-full w-64 border-r border-border/80 bg-surface/95 shadow-2xl shadow-black/10 backdrop-blur-xl transform transition-transform duration-300 ease-in-out 
          ${isOpen ? "translate-x-0" : "-translate-x-full"} md:top-16 md:h-[calc(100vh-4rem)] md:translate-x-0`}
      >
        <div className="flex h-full flex-col p-6">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-text-secondary">
                Navegação
              </span>
              <p className="mt-1 text-sm font-semibold text-text-primary">
                Explore a plataforma
              </p>
            </div>
            <Button
              onClick={() => setIsOpen(false)}
              className="rounded-xl p-2 text-text-secondary transition-all hover:bg-bg-main hover:text-text-primary md:hidden"
              aria-label="Fechar menu"
            >
              <X size={20} />
            </Button>
          </div>

          <nav className="flex-1 space-y-2">
            {navData.menuItems.map((item) => {
              // 1. Atribuímos o ícone a uma variável constante começando com letra Maiúscula
              // Se o ícone não existir no mapa, usamos o 'Home' como fallback
              const IconComponent = IconMap[item.icon] || Home;

              return (
                <Link
                  key={item.id}
                  to={item.path}
                  tabIndex={isOpen ? 0 : -1}
                  className="group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-text-secondary transition-all hover:bg-primary/10 hover:text-primary"
                >
                  <IconComponent size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-border pt-6">
            <p className="text-[10px] font-bold uppercase tracking-widest text-text-secondary opacity-80">
              Suporte
            </p>
            <Button className="mt-4 flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm text-text-secondary transition-all hover:bg-bg-main hover:text-primary">
              <Info size={18} /> Central de Ajuda
            </Button>
          </div>
        </div>
      </aside>
    </div>
  );
}
