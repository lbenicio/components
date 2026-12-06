"use client";

import { useState } from "react";
import { Button } from "./button.js";

export function MarkAllNotificationsRead() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function markAllRead() {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/notifications/read-all", {
        method: "POST",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Request failed");
      window.location.reload();
    } catch {
      setError("Notifications could not be marked as read. Try again.");
      setPending(false);
    }
  }

  return (
    <span className="lbc-notification-mark-all-wrap">
      <Button
        disabled={pending}
        onClick={markAllRead}
        type="button"
        variant="secondary"
      >
        {pending ? "Updating…" : "Mark all as read"}
      </Button>
      {error && (
        <span className="lbc-notification-mark-all-error" role="alert">
          {error}
        </span>
      )}
    </span>
  );
}
