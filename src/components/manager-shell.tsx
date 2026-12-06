"use client";

import {
  useEffect,
  useId,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { classNames } from "../lib/class-names.js";
import { DropdownMenu } from "./dropdown-menu.js";
import { AppLink, type LinkComponent } from "./link.js";

export type ThemeMode = "light" | "dark" | "system";

export interface ManagerProfile {
  name: string;
  email?: string | null;
  emailVerified?: boolean | null;
  expiresAt?: number | null;
  authenticationMethods?: readonly string[];
  identityProvider?: string | null;
  issuedAt?: number | null;
  issuer?: string | null;
  subject?: string | null;
  username?: string | null;
  picture?: string | null;
}

export interface ManagerNavigationItem {
  href: string;
  label: string;
  icon?: ReactNode;
  activeWhen?: readonly string[];
}

export interface ApplicationShellProps {
  appName: string;
  activePath?: string;
  children: ReactNode;
  footer?: ReactNode;
  footerNote?: ReactNode;
  headerActions?: ReactNode;
  headerNavigation?: readonly ManagerNavigationItem[];
  linkComponent?: LinkComponent;
  mark?: ReactNode;
  navigation: readonly ManagerNavigationItem[];
  profile: ManagerProfile;
  storageKey: string;
  subtitle?: string;
}

export type ManagerShellProps = ApplicationShellProps;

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
  collapsed = false,
  item,
  linkComponent,
  onNavigate,
  pathname,
  variant,
}: {
  collapsed?: boolean;
  item: ManagerNavigationItem;
  linkComponent?: LinkComponent;
  onNavigate?: (href: string) => void;
  pathname: string;
  variant: "sidebar" | "header";
}) {
  const active = isActive(pathname, item);
  return (
    <AppLink
      aria-label={variant === "sidebar" && collapsed ? item.label : undefined}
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
      {(item.icon || collapsed) && (
        <span aria-hidden="true" className="lbc-nav-icon">
          {item.icon ?? item.label.trim().charAt(0).toUpperCase()}
        </span>
      )}
      <span className="lbc-nav-label">{item.label}</span>
    </AppLink>
  );
}

export function ApplicationShell({
  activePath,
  appName,
  children,
  footer,
  footerNote,
  headerActions,
  headerNavigation,
  linkComponent,
  mark,
  navigation,
  profile,
  storageKey,
  subtitle = "Private administration",
}: ApplicationShellProps) {
  const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_WIDTH);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("system");
  const [resizing, setResizing] = useState(false);
  const [pathname, setPathname] = useState("");
  const widthKey = `lbc:${storageKey}:sidebar-width`;
  const collapsedKey = `lbc:${storageKey}:sidebar-collapsed`;
  const themeKey = `lbc:${storageKey}:theme`;
  const sidebarId = useId();

  useEffect(() => {
    const syncPathname = () => setPathname(window.location.pathname);
    syncPathname();
    window.addEventListener("popstate", syncPathname);
    try {
      const storedWidth = Number(window.localStorage.getItem(widthKey));
      if (Number.isFinite(storedWidth) && storedWidth > 0)
        setSidebarWidth(clampWidth(storedWidth));
      setSidebarCollapsed(window.localStorage.getItem(collapsedKey) === "true");
      const storedTheme = readTheme(window.localStorage.getItem(themeKey));
      setTheme(storedTheme);
      applyTheme(storedTheme);
    } catch {
      applyTheme("system");
    }
    return () => window.removeEventListener("popstate", syncPathname);
  }, [collapsedKey, themeKey, widthKey]);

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

  function toggleSidebar() {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    try {
      window.localStorage.setItem(collapsedKey, String(next));
    } catch {
      // The sidebar remains usable if browser storage is unavailable.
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
    <div
      className={classNames(
        "lbc-shell",
        sidebarCollapsed ? "is-collapsed" : undefined,
      )}
      style={style}
    >
      <aside
        aria-label={`${appName} sidebar`}
        className="lbc-sidebar"
        id={sidebarId}
      >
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
              collapsed={sidebarCollapsed}
              variant="sidebar"
            />
          ))}
        </nav>
        <div className="lbc-sidebar-footer">
          <button
            aria-controls={sidebarId}
            aria-expanded={!sidebarCollapsed}
            aria-label={
              sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
            }
            className="lbc-sidebar-toggle"
            onClick={toggleSidebar}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            type="button"
          >
            <span aria-hidden="true" className="lbc-sidebar-toggle-icon">
              <svg fill="none" viewBox="0 0 20 20">
                <path
                  d={sidebarCollapsed ? "m7 4 6 6-6 6" : "m13 4-6 6 6 6"}
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
            </span>
            {!sidebarCollapsed && (
              <span className="lbc-sidebar-toggle-label">Collapse sidebar</span>
            )}
          </button>
        </div>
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
          <div className="lbc-user-controls">
            {headerActions && (
              <div className="lbc-header-actions">{headerActions}</div>
            )}
            <div
              aria-label="Color theme"
              className="lbc-header-theme-picker"
              role="group"
            >
              {(["light", "dark", "system"] as const).map((mode) => (
                <button
                  aria-label={`${mode[0]?.toUpperCase()}${mode.slice(1)} theme`}
                  aria-pressed={theme === mode}
                  className="lbc-header-theme-option"
                  key={mode}
                  onClick={() => chooseTheme(mode)}
                  title={`${mode[0]?.toUpperCase()}${mode.slice(1)} theme`}
                  type="button"
                >
                  <span aria-hidden="true">
                    {mode === "light" ? "☼" : mode === "dark" ? "☾" : "◐"}
                  </span>
                </button>
              ))}
            </div>
            <DropdownMenu
              ariaLabel={`Account menu for ${displayName}`}
              items={[
                { href: "/account", label: "Account" },
                {
                  href: "https://lbenicio.cloudflareaccess.com",
                  label: "Cloudflare dashboard",
                },
                {
                  href: "/cdn-cgi/access/logout",
                  label: "Log out",
                  tone: "danger",
                },
              ]}
              linkComponent={linkComponent}
              menuLabel="Account options"
              trigger={
                <>
                  <span aria-hidden="true" className="lbc-avatar">
                    <span className="lbc-avatar-fallback">
                      {initials(profile)}
                    </span>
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
                  <span aria-hidden="true" className="lbc-account-chevron">
                    ⌄
                  </span>
                </>
              }
              triggerClassName="lbc-account"
            />
          </div>
        </header>
        <div className="lbc-content">{children}</div>
        <footer className="lbc-footer">
          {footer ?? (
            <>
              <span className="lbc-footer-brand">
                <span aria-hidden="true" className="lbc-footer-status" />
                <span className="lbc-footer-brand-copy">
                  <strong>{appName}</strong>
                  <small>Private administration workspace</small>
                </span>
              </span>
              <div className="lbc-footer-meta">
                {footerNote && (
                  <span className="lbc-footer-note">{footerNote}</span>
                )}
                <span>
                  © {new Date().getFullYear()} {appName}
                </span>
              </div>
            </>
          )}
        </footer>
      </main>
    </div>
  );
}

export const ManagerShell = ApplicationShell;
