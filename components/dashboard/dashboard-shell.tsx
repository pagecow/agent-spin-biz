"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

type InternalStatus = "running" | "pausing" | "paused";

const SYNTHETIC_FIRST_NAME = "Jess";

function greetingForHour(date: Date): string {
  const h = date.getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function StatusPill({ status }: { status: InternalStatus }) {
  if (status === "running") {
    return (
      <span
        className="inline-flex items-center gap-2 rounded-[999px] bg-[var(--success-subtle)] px-3 py-1.5 text-sm font-medium text-[var(--success-default)] ring-1 ring-[var(--success-default)]/20"
        aria-label="Running"
      >
        <span className="text-[var(--success-default)]" aria-hidden="true">
          ●
        </span>
        Running
      </span>
    );
  }
  if (status === "pausing") {
    return (
      <span
        className="inline-flex items-center gap-2 rounded-[999px] bg-[var(--warning-subtle)] px-3 py-1.5 text-sm font-medium text-[var(--warning-default)] ring-1 ring-[var(--warning-default)]/25 motion-safe:animate-pulse"
        aria-live="polite"
        aria-label="Pausing"
      >
        <span aria-hidden="true">…</span>
        Pausing
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center gap-2 rounded-[999px] bg-[var(--warning-subtle)] px-3 py-1.5 text-sm font-medium text-[var(--warning-default)] ring-1 ring-[var(--warning-default)]/25"
      aria-label="Paused"
    >
      <span className="font-bold leading-none" aria-hidden="true">
        ❚❚
      </span>
      Paused
    </span>
  );
}

function PauseConfirmDialog({
  open,
  titleId,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  titleId: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLButtonElement>("button[data-primary]")?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCancel();
      }
      if (e.key === "Enter") {
        e.preventDefault();
        onConfirm();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel, onConfirm]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--surface-inverse)]/40 p-4 sm:items-center"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-lg rounded-[var(--radius-md)] bg-[var(--surface-raised)] p-6 shadow-[var(--shadow-popover)] ring-1 ring-[var(--border-subtle)]"
      >
        <h2
          id={titleId}
          className="text-xl font-semibold tracking-tight text-[var(--content-primary)]"
        >
          Pause your whole business?
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base text-[var(--content-secondary)]">
          <li>New work for your business will stop.</li>
          <li>Money you already earned stays where it is.</li>
          <li>You can start again anytime with one tap.</li>
        </ul>
        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-11 min-w-[44px] items-center justify-center rounded-[var(--radius-sm)] px-5 py-2.5 text-base font-medium text-[var(--content-primary)] ring-[var(--border-focus)] transition-colors hover:bg-[var(--surface-sunken)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            Cancel
          </button>
          <button
            type="button"
            data-primary
            onClick={onConfirm}
            className="inline-flex min-h-11 min-w-[44px] items-center justify-center rounded-[var(--radius-sm)] bg-[var(--critical-default)] px-5 py-2.5 text-base font-semibold text-[var(--content-on-brand)] shadow-[var(--shadow-raised)] transition-colors hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2"
          >
            Pause everything
          </button>
        </div>
        <p className="mt-3 text-center text-xs text-[var(--content-tertiary)] sm:text-left">
          Press <kbd className="rounded bg-[var(--surface-sunken)] px-1">Enter</kbd> to pause,{" "}
          <kbd className="rounded bg-[var(--surface-sunken)] px-1">Esc</kbd> to cancel.
        </p>
      </div>
    </div>
  );
}

function subscribePrefersReducedMotion(onStoreChange: () => void): () => void {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getPrefersReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getPrefersReducedMotionServerSnapshot(): boolean {
  return false;
}

function formatPausedAgo(from: Date, now: Date): string {
  const sec = Math.max(0, Math.floor((now.getTime() - from.getTime()) / 1000));
  if (sec < 60) return "less than a minute ago";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} minute${min === 1 ? "" : "s"} ago`;
  const hr = Math.floor(min / 60);
  return `${hr} hour${hr === 1 ? "" : "s"} ago`;
}

export function DashboardShell() {
  const dialogTitleId = useId();
  const [status, setStatus] = useState<InternalStatus>("running");
  const [pauseOpen, setPauseOpen] = useState(false);
  const [pausedAt, setPausedAt] = useState<Date | null>(null);
  const [nowTick, setNowTick] = useState(0);
  const reducedMotion = useSyncExternalStore(
    subscribePrefersReducedMotion,
    getPrefersReducedMotionSnapshot,
    getPrefersReducedMotionServerSnapshot,
  );

  const openPauseDialog = useCallback(() => {
    if (status === "paused" || status === "pausing") return;
    setPauseOpen(true);
  }, [status]);

  const closePauseDialog = useCallback(() => setPauseOpen(false), []);

  const confirmPause = useCallback(() => {
    setPauseOpen(false);
    setStatus("pausing");
    const delay = reducedMotion ? 0 : 1500;
    window.setTimeout(() => {
      setPausedAt(new Date());
      setStatus("paused");
    }, delay);
  }, [reducedMotion]);

  const resume = useCallback(() => {
    setStatus("running");
    setPausedAt(null);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isModPeriod =
        e.key === "." && (e.metaKey || e.ctrlKey);
      if (!isModPeriod) return;
      if (status !== "running") return;
      e.preventDefault();
      openPauseDialog();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openPauseDialog, status]);

  useEffect(() => {
    if (status !== "paused" || !pausedAt) return;
    const id = window.setInterval(() => setNowTick((t) => t + 1), 60_000);
    return () => window.clearInterval(id);
  }, [status, pausedAt]);

  const greet = greetingForHour(new Date());
  const headline =
    status === "paused" && pausedAt
      ? `You paused your business ${formatPausedAgo(pausedAt, new Date())}. Nothing is running.`
      : status === "paused"
        ? `You paused your business. Nothing is running.`
        : status === "pausing"
          ? `Finishing what was started, then pausing. About ${reducedMotion ? "a moment" : "a few seconds"}.`
          : `${greet}, ${SYNTHETIC_FIRST_NAME}. Your business is running.`;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--surface-canvas)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--surface-raised)]/95 shadow-[var(--shadow-raised)] backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-8">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3 md:gap-4">
            <StatusPill status={status} />
            <p
              className="min-w-0 flex-1 text-base leading-snug text-[var(--content-primary)] md:text-lg"
              data-relative-refresh={nowTick}
            >
              {headline}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {status === "running" ? (
              <button
                type="button"
                onClick={openPauseDialog}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--critical-default)] px-4 py-2.5 text-sm font-semibold text-[var(--content-on-brand)] shadow-[var(--shadow-raised)] transition-colors hover:bg-[var(--brand-pressed)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 md:px-5"
              >
                Pause my business
              </button>
            ) : status === "pausing" ? (
              <button
                type="button"
                disabled
                className="inline-flex min-h-11 cursor-wait items-center justify-center rounded-[var(--radius-sm)] bg-[var(--border-subtle)] px-4 py-2.5 text-sm font-semibold text-[var(--content-tertiary)] md:px-5"
              >
                Pausing…
              </button>
            ) : (
              <button
                type="button"
                onClick={resume}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--brand-default)] px-4 py-2.5 text-sm font-semibold text-[var(--content-on-brand)] shadow-[var(--shadow-raised)] transition-colors hover:bg-[var(--brand-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 md:px-5"
              >
                Resume
              </button>
            )}
          </div>
        </div>
        <p className="border-t border-[var(--border-subtle)] px-4 py-2 text-center text-xs text-[var(--content-tertiary)] md:text-left md:px-8">
          <span className="underline decoration-[var(--content-tertiary)] underline-offset-2">
            Pause history
          </span>{" "}
          <span className="hidden sm:inline">— times you paused and started again.</span>
        </p>
      </header>

      {status === "paused" && (
        <div
          role="status"
          className="border-b border-[var(--warning-default)]/30 bg-[var(--warning-subtle)] px-4 py-4 text-[var(--content-primary)] md:px-8"
        >
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4">
            <p className="flex items-start gap-2 text-base font-medium">
              <span aria-hidden="true" className="mt-0.5 text-[var(--warning-default)]">
                ●
              </span>
              <span>
                Your business is paused. Nothing is running.{" "}
                <button
                  type="button"
                  onClick={resume}
                  className="font-semibold text-[var(--brand-default)] underline decoration-[var(--brand-default)] underline-offset-2 hover:text-[var(--brand-hover)] focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]"
                >
                  Resume now
                </button>
              </span>
            </p>
          </div>
        </div>
      )}

      <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-8 px-4 py-8 md:px-8">
        <section aria-labelledby="kpi-heading" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <h2 id="kpi-heading" className="sr-only">
            Key numbers
          </h2>
          {["Today", "This month", "Lifetime", "AI spend, this month"].map((label) => (
            <div
              key={label}
              className="rounded-[var(--radius-md)] bg-[var(--surface-raised)] p-4 shadow-[var(--shadow-raised)] ring-1 ring-[var(--border-subtle)]"
            >
              <p className="text-sm text-[var(--content-secondary)]">{label}</p>
              <p className="mt-2 font-semibold tabular-nums text-2xl text-[var(--content-primary)]">
                —
              </p>
              <p className="mt-1 text-xs text-[var(--content-tertiary)]">Loading…</p>
            </div>
          ))}
        </section>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <section
            aria-labelledby="activity-heading"
            className="min-h-[320px] rounded-[var(--radius-md)] bg-[var(--surface-raised)] p-6 shadow-[var(--shadow-raised)] ring-1 ring-[var(--border-subtle)]"
          >
            <h2
              id="activity-heading"
              className="text-lg font-semibold text-[var(--content-primary)]"
            >
              What your business did
            </h2>
            <p className="mt-6 text-[var(--content-secondary)]">
              Nothing to show yet. When your business starts, updates will show up here first.
            </p>
          </section>
          <aside className="space-y-8">
            <section
              aria-labelledby="templates-heading"
              className="rounded-[var(--radius-md)] bg-[var(--surface-raised)] p-6 shadow-[var(--shadow-raised)] ring-1 ring-[var(--border-subtle)]"
            >
              <h2
                id="templates-heading"
                className="text-lg font-semibold text-[var(--content-primary)]"
              >
                Your templates
              </h2>
              <p className="mt-4 text-sm text-[var(--content-secondary)]">
                Placeholder — details land with template stats.
              </p>
            </section>
            <section
              aria-labelledby="integrations-heading"
              className="rounded-[var(--radius-md)] bg-[var(--surface-raised)] p-6 shadow-[var(--shadow-raised)] ring-1 ring-[var(--border-subtle)]"
            >
              <h2
                id="integrations-heading"
                className="text-lg font-semibold text-[var(--content-primary)]"
              >
                Connections
              </h2>
              <p className="mt-4 text-sm text-[var(--content-secondary)]">
                Placeholder — health and reconnect flow next.
              </p>
            </section>
          </aside>
        </div>
      </main>

      <PauseConfirmDialog
        open={pauseOpen}
        titleId={dialogTitleId}
        onConfirm={confirmPause}
        onCancel={closePauseDialog}
      />
    </div>
  );
}
