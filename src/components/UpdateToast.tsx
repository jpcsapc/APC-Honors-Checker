"use client";

import * as React from "react";
import { X, Megaphone } from "lucide-react";
import releases from "../../updates.json";
import type { Release } from "@/lib/updates";

// The popup shows the first release in updates.json until the visitor closes it
const latest: Release = releases[0];
const STORAGE_KEY = "lastSeenUpdateDate";

export function UpdateToast() {
  const [visible, setVisible] = React.useState(false);
  const [exiting, setExiting] = React.useState(false);

  React.useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === latest.date) return;
    } catch {
      return; // Without storage, the popup would come back on every visit
    }
    const timeout = setTimeout(() => setVisible(true), 120);
    return () => clearTimeout(timeout);
  }, []);

  const dismiss = () => {
    setExiting(true);
    try {
      localStorage.setItem(STORAGE_KEY, latest.date);
    } catch {
      /* ignore */
    }
    setTimeout(() => setVisible(false), 350);
  };

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`update-toast ${exiting ? "update-toast--exit" : "update-toast--enter"}`}
    >
      {/* Header row */}
      <div className="update-toast__header">
        <span className="update-toast__icon">
          <Megaphone className="h-4 w-4" />
        </span>
        <span className="update-toast__title">What&rsquo;s new</span>
        <button
          onClick={dismiss}
          aria-label="Dismiss update notification"
          className="update-toast__close"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Feature list */}
      <div className="update-toast__entries">
        {latest.updates.map((update) => (
          <div key={update.title} className="update-toast__entry">
            <div className="update-toast__feature">
              <p className="update-toast__feature-title">{update.title}</p>
              <p className="update-toast__feature-desc">{update.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Footer CTA */}
      <button onClick={dismiss} className="update-toast__cta">
        Got it
      </button>
    </div>
  );
}
