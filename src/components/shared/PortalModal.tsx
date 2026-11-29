// src/components/shared/PortalModal.tsx
"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";

interface PortalModalProps {
  children: React.ReactNode;
  onClose: () => void;
}

export default function PortalModal({ children, onClose }: PortalModalProps) {
  // Ensure portal container exists
  const modalRoot = typeof document !== "undefined" ? document.body : null;

  // Prevent background scroll when modal is open
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  if (!modalRoot) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080A14]/80 p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        // Close when clicking backdrop, but not when clicking inside content
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {children}
    </div>,
    modalRoot
  );
}
