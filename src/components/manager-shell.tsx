"use client";

import {
  useEffect,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { classNames } from "../lib/class-names.js";
import { AppLink, type LinkComponent } from "./link.js";

export type ThemeMode = "light" | "dark" | "system";

export interface ManagerProfile {
  name: string;
  email?: string | null;
  username?: string | null;
  picture?: string | null;
}

export interface ManagerNavigationItem {
  href: string;
  label: string;
  icon?: ReactNode;
  activeWhen?: readonly string[];
}

export interface ManagerShellProps {
  appName: string;
  activePath?: string;
  children: ReactNode;
  footerNote?: ReactNode;
  headerNavigation?: readonly ManagerNavigationItem[];
  linkComponent?: LinkComponent;
  mark?: ReactNode;
  navigation: readonly ManagerNavigationItem[];
  note?: ReactNode;
  profile: ManagerProfile;
  storageKey: string;
  subtitle?: string;
}

const MIN_WIDTH = 200;
const MAX_WIDTH = 380;
const DEFAULT_WIDTH = 260;

function clampWidth(width: number) {
  return Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width));
}

function readTheme(value: string | null): ThemeMode {
  return value === "light" || value === "dark" ? value : "system";
}

function applyTheme(mode: ThemeMode) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme =
    mode === "system" ? (prefersDark ? "dark" : "light") : mode;
}

function isActive(pathname: string, item: ManagerNavigationItem) {
  const matches = item.activeWhen ?? [item.href];
  return matches.some((path) =>
    path === "/"
      ? pathname === "/"
      : pathname === path || pathname.startsWith(`${path}/`),
  );
}

function initials(profile: ManagerProfile) {
  return (
    profile.name.trim()[0] ||
    profile.email?.trim()[0] ||
    "A"
  ).toUpperCase();
}

function NavigationLink({
  item,
  linkComponent,
  onNavigate,
  pathname,
  variant,
}: {
  item: ManagerNavigationItem;
  linkComponent?: LinkComponent;
  onNavigate?: (href: string) => void;
  pathname: string;
  variant: "sidebar" | "header";
}) {
  const active = isActive(pathname, item);
  return (
    <AppLink
      aria-current={active ? "page" : undefined}
      className={classNames(
        `lbc-nav-link`,
        `lbc-nav-link--${variant}`,
        active ? "is-active" : undefined,
      )}
      component={linkComponent}
      href={item.href}
      onClick={(event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }
        onNavigate?.(item.href);
      }}
    >
      {item.icon && (
        <span aria-hidden="true" className="lbc-nav-icon">
          {item.icon}
        </span>
      )}
      {item.label}
    </AppLink>
  );
}

export function ManagerShell({
  activePath,
  appName,
  children,
  footerNote,
  headerNavigation,
  linkComponent,
  mark,
  navigation,
  note,
  profile,
  storageKey,
  subtitle = "Private administration",
}: ManagerShellProps) {
  const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_WIDTH);
  const [theme, setTheme] = useState<ThemeMode>("system");
  const [resizing, setResizing] = useState(false);
  const [pathname, setPathname] = useState("");
  const widthKey = `lbc:${storageKey}:sidebar-width`;
  const themeKey = `lbc:${storageKey}:theme`;

  useEffect(() => {
    const syncPathname = () => setPathname(window.location.pathname);
    syncPathname();
    window.addEventListener("popstate", syncPathname);
    try {
      const storedWidth = Number(window.localStorage.getItem(widthKey));
      if (Number.isFinite(storedWidth) && storedWidth > 0)
        setSidebarWidth(clampWidth(storedWidth));
      const storedTheme = readTheme(window.localStorage.getItem(themeKey));
      setTheme(storedTheme);
      applyTheme(storedTheme);
    } catch {
      applyTheme("system");
    }
    return () => window.removeEventListener("popstate", syncPathname);
  }, [themeKey, widthKey]);

  useEffect(() => {
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => applyTheme("system");
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [theme]);

  function saveWidth(clientX: number) {
    const width = clampWidth(clientX);
    setSidebarWidth(width);
    try {
      window.localStorage.setItem(widthKey, String(width));
    } catch {
      // The current page remains resizable if storage is unavailable.
    }
  }

  function chooseTheme(mode: ThemeMode) {
    setTheme(mode);
    applyTheme(mode);
    try {
      window.localStorage.setItem(themeKey, mode);
    } catch {
      // The selected appearance still applies for this page session.
    }
  }

  function startResize(event: PointerEvent<HTMLDivElement>) {
    if (window.innerWidth <= 640) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setResizing(true);
  }

  function keyboardResize(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    saveWidth(sidebarWidth + (event.key === "ArrowRight" ? 16 : -16));
  }

  const style = { "--lbc-sidebar-width": `${sidebarWidth}px` } as CSSProperties;
  const displayName = profile.name.trim() || profile.email || "Account";
  const currentPath = activePath ?? pathname;
  const handleNavigate = (href: string) => {
    try {
      setPathname(new URL(href, window.location.href).pathname);
    } catch {
      setPathname(href);
    }
  };

  return (
    <div className="lbc-shell" style={style}>
      <aside className="lbc-sidebar">
        <AppLink className="lbc-brand" component={linkComponent} href="/">
          <span className="lbc-brand-mark">
            {mark ?? appName.trim()[0]?.toUpperCase()}
          </span>
          <span>
            <strong>{appName}</strong>
            <small>{subtitle}</small>
          </span>
        </AppLink>
        <nav aria-label="Main navigation" className="lbc-side-navigation">
          {navigation.map((item) => (
            <NavigationLink
              item={item}
              key={item.href}
              linkComponent={linkComponent}
              onNavigate={handleNavigate}
              pathname={currentPath}
              variant="sidebar"
            />
          ))}
        </nav>
        <div className="lbc-theme-picker" role="group" aria-label="Color theme">
          {(["light", "dark", "system"] as const).map((mode) => (
            <button
              aria-pressed={theme === mode}
              className="lbc-theme-option"
              key={mode}
              onClick={() => chooseTheme(mode)}
              type="button"
            >
              <span aria-hidden="true">
                {mode === "light" ? "☼" : mode === "dark" ? "☾" : "◐"}
              </span>
              {mode}
            </button>
          ))}
        </div>
        {note && <p className="lbc-sidebar-note">{note}</p>}
        <div
          aria-label="Resize sidebar"
          aria-orientation="vertical"
          aria-valuemax={MAX_WIDTH}
          aria-valuemin={MIN_WIDTH}
          aria-valuenow={sidebarWidth}
          className={classNames(
            "lbc-sidebar-resizer",
            resizing ? "is-resizing" : undefined,
          )}
          onKeyDown={keyboardResize}
          onLostPointerCapture={() => setResizing(false)}
          onPointerCancel={() => setResizing(false)}
          onPointerDown={startResize}
          onPointerMove={(event) => {
            if (resizing) saveWidth(event.clientX);
          }}
          onPointerUp={() => setResizing(false)}
          role="separator"
          tabIndex={0}
          title="Drag to resize; use the arrow keys to adjust"
        />
      </aside>
      <main className="lbc-main">
        <header className="lbc-topbar">
          <div className="lbc-topbar-context">
            <strong>{appName}</strong>
            <span>{subtitle}</span>
          </div>
          {headerNavigation && (
            <nav
              aria-label="Primary navigation"
              className="lbc-header-navigation"
            >
              {headerNavigation.map((item) => (
                <NavigationLink
                  item={item}
                  key={item.href}
                  linkComponent={linkComponent}
                  onNavigate={handleNavigate}
                  pathname={currentPath}
                  variant="header"
                />
              ))}
            </nav>
          )}
          <div className="lbc-account" title={profile.username || undefined}>
            <span aria-hidden="true" className="lbc-avatar">
              <span className="lbc-avatar-fallback">{initials(profile)}</span>
              {profile.picture && (
                <img
                  alt=""
                  className="lbc-avatar-image"
                  referrerPolicy="no-referrer"
                  src={profile.picture}
                  onError={(event) => {
                    event.currentTarget.hidden = true;
                  }}
                />
              )}
            </span>
            <span className="lbc-account-details">
              <strong>{displayName}</strong>
              {profile.email && <small>{profile.email}</small>}
            </span>
          </div>
        </header>
        <div className="lbc-content">{children}</div>
        <footer className="lbc-footer">
          {footerNote && <span>{footerNote}</span>}
          <span>© {new Date().getFullYear()}</span>
        </footer>
      </main>
    </div>
  );
}
