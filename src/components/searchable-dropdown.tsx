"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { classNames } from "../lib/class-names.js";

export interface SearchableDropdownOption {
  value: string;
  label: string;
  keywords?: string;
}

export interface SearchableDropdownProps {
  id?: string;
  name: string;
  label: string;
  value: string;
  options: readonly SearchableDropdownOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyLabel?: string;
  disabled?: boolean;
  className?: string;
  onValueChange?: (value: string) => void;
}

export function SearchableDropdown({
  className,
  disabled = false,
  emptyLabel = "No matching options.",
  id,
  label,
  name,
  onValueChange,
  options,
  placeholder = "Select an option",
  searchPlaceholder = "Search options…",
  value,
}: SearchableDropdownProps) {
  const generatedId = useId();
  const controlId = id ?? `lbc-dropdown-${generatedId}`;
  const panelId = `${controlId}-panel`;
  const listId = `${controlId}-options`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedValue, setSelectedValue] = useState(value);
  useEffect(() => setSelectedValue(value), [value]);
  const selected = options.find((option) => option.value === selectedValue);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredOptions = normalizedQuery
    ? options.filter((option) =>
        `${option.label} ${option.value} ${option.keywords ?? ""}`
          .toLocaleLowerCase()
          .includes(normalizedQuery),
      )
    : options;

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [open]);

  function choose(nextValue: string) {
    setSelectedValue(nextValue);
    onValueChange?.(nextValue);
    setQuery("");
    setOpen(false);
    triggerRef.current?.focus();
  }

  function moveOptionFocus(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const optionButtons =
      listRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]');
    if (!optionButtons?.length) return;
    event.preventDefault();
    const activeIndex = Array.from(optionButtons).indexOf(
      document.activeElement as HTMLButtonElement,
    );
    const step = event.key === "ArrowDown" ? 1 : -1;
    const nextIndex =
      activeIndex < 0
        ? step > 0
          ? 0
          : optionButtons.length - 1
        : (activeIndex + step + optionButtons.length) % optionButtons.length;
    optionButtons[nextIndex]?.focus();
  }

  return (
    <div className={classNames("lbc-search-dropdown", className)} ref={rootRef}>
      <input name={name} type="hidden" value={selectedValue} />
      <button
        aria-controls={panelId}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={label}
        className="lbc-search-dropdown-trigger"
        disabled={disabled}
        id={controlId}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
          }
        }}
        ref={triggerRef}
        type="button"
      >
        <span className={selected ? undefined : "is-placeholder"}>
          {selected?.label ?? placeholder}
        </span>
        <span aria-hidden="true" className="lbc-search-dropdown-chevron">
          ⌄
        </span>
      </button>
      {open && (
        <div
          aria-label={`${label} options`}
          className="lbc-search-dropdown-panel"
          id={panelId}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              setOpen(false);
              triggerRef.current?.focus();
            }
          }}
          role="dialog"
        >
          <input
            aria-label={`Search ${label}`}
            className="lbc-search-dropdown-search"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={moveOptionFocus}
            placeholder={searchPlaceholder}
            ref={searchRef}
            type="search"
            value={query}
          />
          <div
            aria-label={`${label} choices`}
            className="lbc-search-dropdown-options"
            id={listId}
            ref={listRef}
            role="listbox"
          >
            {filteredOptions.length === 0 ? (
              <p className="lbc-search-dropdown-empty">{emptyLabel}</p>
            ) : (
              filteredOptions.map((option) => (
                <button
                  aria-selected={option.value === selectedValue}
                  className="lbc-search-dropdown-option"
                  key={option.value}
                  onClick={() => choose(option.value)}
                  onKeyDown={moveOptionFocus}
                  role="option"
                  type="button"
                >
                  <span>{option.label}</span>
                  {option.value === selectedValue && (
                    <span aria-hidden="true">✓</span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
