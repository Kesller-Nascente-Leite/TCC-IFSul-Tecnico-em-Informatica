import { Button, Heading } from "react-aria-components";
import { AlertTriangle, CheckCircle, Info, XCircle, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { ModalComponent } from "@/shared/components/ui/ModalComponent";
interface ConfirmDialogProps {
  // Controle do dialog
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;

  // Conteúdo
  title?: string;
  message?: string | ReactNode;

  // Botões
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void | boolean | Promise<void | boolean>;
  onCancel?: () => void;

  // Variantes
  variant?: "info" | "success" | "warning" | "danger";

  // Opções
  showCancelButton?: boolean;
  isLoading?: boolean;
  isConfirmDisabled?: boolean;
  isDark?: boolean;
  useThemeColors?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onOpenChange,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  onConfirm,
  onCancel,
  variant = "info",
  showCancelButton = true,
  isLoading = false,
  isConfirmDisabled = false,
  isDark = false,
  useThemeColors = false,
}: ConfirmDialogProps) {
  const handleConfirm = async () => {
    if (onConfirm) {
      const shouldClose = await onConfirm();
      if (shouldClose === false) return;
    }
    if (onOpenChange) {
      onOpenChange(false);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
    if (onOpenChange) {
      onOpenChange(false);
    }
  };

  // Configuração de variantes
  const variantConfig = {
    info: {
      icon: Info,
      iconBg: useThemeColors ? "bg-primary/10" : isDark ? "bg-blue-900/30" : "bg-blue-100",
      iconColor: useThemeColors ? "text-primary" : isDark ? "text-blue-400" : "text-blue-600",
      confirmBg: useThemeColors ? "bg-primary hover:bg-primary-hover" : "bg-blue-600 hover:bg-blue-700",
    },
    success: {
      icon: CheckCircle,
      iconBg: isDark ? "bg-green-900/30" : "bg-green-100",
      iconColor: isDark ? "text-green-400" : "text-green-600",
      confirmBg: "bg-green-600 hover:bg-green-700",
    },
    warning: {
      icon: AlertTriangle,
      iconBg: useThemeColors ? "bg-primary/10" : isDark ? "bg-amber-900/30" : "bg-amber-100",
      iconColor: useThemeColors ? "text-primary" : isDark ? "text-amber-400" : "text-amber-600",
      confirmBg: useThemeColors ? "bg-primary hover:bg-primary-hover" : "bg-amber-600 hover:bg-amber-700",
    },
    danger: {
      icon: XCircle,
      iconBg: useThemeColors
        ? "bg-[var(--color-error-light)]"
        : isDark
          ? "bg-red-900/30"
          : "bg-red-100",
      iconColor: useThemeColors
        ? "text-[var(--color-error)]"
        : isDark
          ? "text-red-400"
          : "text-red-600",
      confirmBg: useThemeColors
        ? "bg-[var(--color-error)] hover:opacity-90"
        : "bg-red-600 hover:bg-red-700",
    },
  };

  const config = variantConfig[variant];
  const Icon = config.icon;

  return (
    <ModalComponent
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable={!isLoading}
      size="md"
      className={`rounded-2xl ${
        useThemeColors
          ? "border border-border bg-surface"
          : isDark
            ? "border border-slate-700 bg-slate-800"
            : "border border-slate-200 bg-white"
      }`}
    >
      {(close) => (
            <>
              {/* Header com ícone */}
              <div className="p-6 pb-4">
                <div className="flex items-start gap-4">
                  {/* Ícone */}
                  <div
                    className={`p-3 rounded-xl shrink-0 ${config.iconBg} ${config.iconColor}`}
                  >
                    <Icon size={24} />
                  </div>

                  {/* Título e botão fechar */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Heading
                        slot="title"
                        className={`text-lg font-bold ${
                          useThemeColors
                            ? "text-text-primary"
                            : isDark
                              ? "text-white"
                              : "text-slate-900"
                        }`}
                      >
                        {title}
                      </Heading>

                      {!isLoading && (
                        <Button
                          onPress={close}
                          className={`shrink-0 rounded-lg p-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                            useThemeColors
                              ? "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                              : isDark
                                ? "text-slate-400 hover:bg-slate-700 hover:text-white"
                                : "text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                          }`}
                        >
                          <X size={20} />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Mensagem */}
              <div className="px-6 pb-6">
                <div
                  className={`text-sm leading-relaxed ${
                    useThemeColors
                      ? "text-text-secondary"
                      : isDark
                        ? "text-slate-300"
                        : "text-slate-600"
                  }`}
                >
                  {typeof message === "string" ? <p>{message}</p> : message}
                </div>
              </div>

              {/* Botões de ação */}
              <div
                className={`flex flex-col gap-3 border-t p-4 sm:flex-row sm:justify-end sm:p-6 sm:pt-4 ${
                  useThemeColors
                    ? "border-border"
                    : isDark
                      ? "border-slate-700"
                      : "border-slate-200"
                }`}
              >
                {showCancelButton && (
                  <Button
                    onPress={handleCancel}
                    isDisabled={isLoading}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-50 ${
                      useThemeColors
                        ? "text-text-secondary hover:bg-surface-hover"
                        : isDark
                          ? "text-slate-300 hover:bg-slate-700"
                          : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {cancelText}
                  </Button>
                )}

                <Button
                  onPress={handleConfirm}
                  isDisabled={isLoading || isConfirmDisabled}
                  className={`px-6 py-2 rounded-lg font-semibold text-sm ${useThemeColors ? "text-[var(--color-bg-main)]" : "text-white"} transition-all shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${useThemeColors ? "focus-visible:ring-[var(--color-error)]" : "focus-visible:ring-primary"} disabled:opacity-50 disabled:cursor-not-allowed ${config.confirmBg}`}
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <svg
                        className="animate-spin h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      <span>Processando...</span>
                    </div>
                  ) : (
                    confirmText
                  )}
                </Button>
              </div>
            </>
      )}
    </ModalComponent>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useConfirmDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [dialogConfig, setDialogConfig] = useState<Partial<ConfirmDialogProps>>(
    {},
  );

  const confirm = (config: Partial<ConfirmDialogProps>) => {
    return new Promise<boolean>((resolve) => {
      setDialogConfig({
        ...config,
        onConfirm: async () => {
          if (config.onConfirm) {
            await config.onConfirm();
          }
          setIsOpen(false);
          resolve(true);
        },
        onCancel: () => {
          if (config.onCancel) {
            config.onCancel();
          }
          setIsOpen(false);
          resolve(false);
        },
      });
      setIsOpen(true);
    });
  };

  return {
    isOpen,
    setIsOpen,
    confirm,
    dialogConfig,
  };
}
