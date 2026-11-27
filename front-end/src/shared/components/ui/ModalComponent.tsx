import { Dialog, Modal, ModalOverlay } from "react-aria-components";
import type { CSSProperties, ReactNode } from "react";

type ModalSize = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl";

interface ModalComponentProps {
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  onClose?: () => void;
  children: ReactNode | ((close: () => void) => ReactNode);
  size?: ModalSize;
  isDismissable?: boolean;
  isKeyboardDismissDisabled?: boolean;
  overlayClassName?: string;
  className?: string;
  dialogClassName?: string;
  style?: CSSProperties;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
};

export function ModalComponent({
  isOpen = true,
  onOpenChange,
  onClose,
  children,
  size = "md",
  isDismissable = true,
  isKeyboardDismissDisabled = false,
  overlayClassName = "",
  className = "",
  dialogClassName = "",
  style,
}: ModalComponentProps) {
  const handleOpenChange = (nextIsOpen: boolean) => {
    onOpenChange?.(nextIsOpen);

    if (!nextIsOpen) {
      onClose?.();
    }
  };

  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      isDismissable={isDismissable}
      isKeyboardDismissDisabled={isKeyboardDismissDisabled}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm data-entering:animate-in data-[entering]:fade-in data-exiting:animate-out data-[exiting]:fade-out ${overlayClassName}`}
    >
      <Modal
        className={`w-full ${SIZE_CLASSES[size]} shadow-2xl outline-none data-entering:animate-in data-[entering]:zoom-in-95 data-exiting:animate-out data-[exiting]:zoom-out-95 ${className}`}
        style={style}
      >
        <Dialog className={`outline-none ${dialogClassName}`}>
          {({ close }) =>
            typeof children === "function" ? children(close) : children
          }
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
