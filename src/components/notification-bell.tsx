"use client";

import { useEffect, useRef, useState } from "react";

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  href: string;
  created_at: string;
  read_at: string | null;
};

type NotificationResponse = {
  unread: number;
  notifications: NotificationItem[];
};

export function NotificationBell() {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<NotificationResponse>({
    unread: 0,
    notifications: [],
  });

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch("/api/notifications?limit=6", {
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        if (!response.ok) return;
        const result = (await response.json()) as NotificationResponse;
        if (active && Array.isArray(result.notifications)) setData(result);
      } catch {
        // A temporary notification service issue should not block the admin UI.
      }
    };
    void refresh();
    const timer = window.setInterval(refresh, 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div className="lbc-notification-root" ref={root}>
      <button
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={
          data.unread ? `Notifications, ${data.unread} unread` : "Notifications"
        }
        className="lbc-notification-bell"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>
        {data.unread > 0 && (
          <span className="lbc-notification-count">
            {data.unread > 99 ? "99+" : data.unread}
          </span>
        )}
      </button>
      {open && (
        <section
          aria-label="Recent notifications"
          className="lbc-notification-popover"
          role="dialog"
        >
          <header className="lbc-notification-heading">
            <div>
              <strong>Notifications</strong>
              <span>{data.unread} unread</span>
            </div>
            <a href="/notifications">View all</a>
          </header>
          {data.notifications.length === 0 ? (
            <p className="lbc-notification-empty">You’re all caught up.</p>
          ) : (
            <ul>
              {data.notifications.map((item) => (
                <li
                  className={item.read_at ? undefined : "is-unread"}
                  key={item.id}
                >
                  <a href={`/notifications/${encodeURIComponent(item.id)}`}>
                    <strong>{item.title}</strong>
                    <span>{item.body}</span>
                    <time dateTime={item.created_at}>
                      {new Date(item.created_at).toLocaleString()}
                    </time>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
