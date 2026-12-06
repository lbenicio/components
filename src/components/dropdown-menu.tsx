"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { classNames } from "../lib/class-names.js";
import { AppLink, type LinkComponent } from "./link.js";

export interface DropdownMenuItem {
  href: string;
  label: string;
  tone?: "default" | "danger";
}

export interface DropdownMenuProps {
  ariaLabel: string;
  items: readonly DropdownMenuItem[];
  linkComponent?: LinkComponent;
  menuLabel: string;
  trigger: ReactNode;
  triggerClassName?: string;
  align?: "start" | "end";
}

type MenuPosition = { top: number; left: number };

const EDGE_GAP = 8;
const TRIGGER_GAP = 6;

export function DropdownMenu({
  align = "end",
  ariaLabel,
  items,
  linkComponent,
  menuLabel,
  trigger,
  triggerClassName,
}: DropdownMenuProps) {
  const id = useId();
  const menuId = `lbc-menu-${id}`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition | null>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const placeMenu = () => {
      const triggerRect = triggerRef.current?.getBoundingClientRect();
      const menuRect = menuRef.current?.getBoundingClientRect();
      if (!triggerRect || !menuRect) return;

      const leftCandidate =
        align === "end" ? triggerRect.right - menuRect.width : triggerRect.left;
      const left = Math.max(
        EDGE_GAP,
        Math.min(leftCandidate, window.innerWidth - menuRect.width - EDGE_GAP),
      );
      const below = triggerRect.bottom + TRIGGER_GAP;
      const above = triggerRect.top - menuRect.height - TRIGGER_GAP;
      const top =
        below + menuRect.height <= window.innerHeight - EDGE_GAP ||
        above < EDGE_GAP
          ? Math.min(below, window.innerHeight - menuRect.height - EDGE_GAP)
          : above;
      setPosition({ top: Math.max(EDGE_GAP, top), left });
    };

    placeMenu();
    window.addEventListener("resize", placeMenu);
    window.addEventListener("scroll", placeMenu, true);
    return () => {
      window.removeEventListener("resize", placeMenu);
      window.removeEventListener("scroll", placeMenu, true);
    };
  }, [align, open]);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();

    const closeOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Node &&
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    };

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function moveFocus(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const menuItems = menuRef.current?.querySelectorAll<HTMLElement>(
      '[role="menuitem"]:not([aria-disabled="true"])',
    );
    if (!menuItems?.length) return;
    event.preventDefault();
    const currentIndex = Array.from(menuItems).indexOf(
      document.activeElement as HTMLElement,
    );
    const nextIndex =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? menuItems.length - 1
          : currentIndex < 0
            ? 0
            : (currentIndex +
                (event.key === "ArrowDown" ? 1 : -1) +
                menuItems.length) %
              menuItems.length;
    menuItems[nextIndex]?.focus();
  }

  return (
    <>
      <button
        aria-controls={menuId}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={ariaLabel}
        className={classNames("lbc-menu-trigger", triggerClassName)}
        onClick={() => {
          setPosition(null);
          setOpen((current) => !current);
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" || open) return;
          event.preventDefault();
          setPosition(null);
          setOpen(true);
        }}
        ref={triggerRef}
        type="button"
      >
        {trigger}
      </button>
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="lbc-dropdown-menu"
            id={menuId}
            onKeyDown={moveFocus}
            ref={menuRef}
            role="menu"
            aria-label={menuLabel}
            style={{
              left: position?.left ?? 0,
              top: position?.top ?? 0,
              visibility: position ? "visible" : "hidden",
            }}
          >
            {items.map((item) => (
              <AppLink
                aria-current={undefined}
                className={classNames(
                  "lbc-dropdown-menu-item",
                  item.tone === "danger" ? "is-danger" : undefined,
                )}
                component={linkComponent}
                href={item.href}
                key={`${item.href}:${item.label}`}
                onClick={() => setOpen(false)}
                role="menuitem"
                tabIndex={-1}
              >
                {item.label}
              </AppLink>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
