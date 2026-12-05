"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "./button.js";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  closeLabel?: string;
}

export function Modal({
  children,
  closeLabel = "Close dialog",
  description,
  onClose,
  open,
  title,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      aria-describedby={description ? descriptionId : undefined}
      aria-labelledby={headingId}
      className="lbc-modal"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const isBackdropClick =
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom;
        if (isBackdropClick) onClose();
      }}
      ref={dialogRef}
    >
      <header className="lbc-modal-header">
        <div>
          <h2 id={headingId}>{title}</h2>
          {description && <p id={descriptionId}>{description}</p>}
        </div>
        <Button
          aria-label={closeLabel}
          className="lbc-modal-close"
          onClick={onClose}
          variant="ghost"
        >
          <span aria-hidden="true">×</span>
        </Button>
      </header>
      <div className="lbc-modal-content">{children}</div>
    </dialog>
  );
}
