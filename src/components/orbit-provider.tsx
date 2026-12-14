"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createTranslator } from "@/lib/i18n";
import { computeMetrics, type Metrics } from "@/lib/metrics";
import type { Locale, Workspace } from "@/lib/types";

type OrbitContextValue = {
  workspace: Workspace;
  locale: Locale;
  dir: "ltr" | "rtl";
  t: ReturnType<typeof createTranslator>;
  metrics: Metrics;
  pending: boolean;
  toast: string | null;
  hasSession: boolean;
  run: (type: string, payload?: Record<string, unknown>) => Promise<boolean>;
  setLocale: (locale: Locale) => void;
  setWorkspace: (workspace: Workspace) => void;
  notify: (message: string) => void;
  clearToast: () => void;
  refresh: () => Promise<void>;
};

const OrbitContext = createContext<OrbitContextValue | null>(null);

export function OrbitProvider({
  initialWorkspace,
  hasSession,
  children,
  scopeDirection = true,
}: {
  initialWorkspace: Workspace;
  hasSession: boolean;
  children: ReactNode;
  scopeDirection?: boolean;
}) {
  const [workspace, setWorkspace] = useState<Workspace>(initialWorkspace);
  const [locale, setLocaleState] = useState<Locale>(initialWorkspace.prefs.locale);
  const [pending, setPending] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!scopeDirection) return;
    document.documentElement.lang = locale === "fa" ? "fa" : "en";
    document.documentElement.dir = locale === "fa" ? "rtl" : "ltr";
  }, [locale, scopeDirection]);

  const run = useCallback(
    async (type: string, payload: Record<string, unknown> = {}) => {
      setPending(true);
      try {
        const response = await fetch("/api/action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type, payload }),
        });
        const data = (await response.json()) as { ok: boolean; workspace?: Workspace };
        if (data.ok && data.workspace) {
          setWorkspace(data.workspace);
          return true;
        }
        notify("Something went wrong. Try again.");
        return false;
      } catch {
        notify("Network unavailable.");
        return false;
      } finally {
        setPending(false);
      }
    },
    [notify],
  );

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      setWorkspace((prev) => ({ ...prev, prefs: { ...prev.prefs, locale: next } }));
      void fetch("/api/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "updatePrefs", payload: { locale: next } }),
      });
    },
    [],
  );

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/workspace");
      const data = (await response.json()) as { ok: boolean; workspace?: Workspace };
      if (data.ok && data.workspace) {
        setWorkspace(data.workspace);
        setLocaleState(data.workspace.prefs.locale);
      }
    } catch {
      notify("Could not refresh your workspace.");
    }
  }, [notify]);

  const metrics = useMemo(() => computeMetrics(workspace, locale), [workspace, locale]);
  const t = useMemo(() => createTranslator(locale), [locale]);
  const dir: "ltr" | "rtl" = locale === "fa" ? "rtl" : "ltr";

  return (
    <OrbitContext.Provider
      value={{
        workspace,
        locale,
        dir,
        t,
        metrics,
        pending,
        toast,
        hasSession,
        run,
        setLocale,
        setWorkspace,
        notify,
        clearToast: () => setToast(null),
        refresh,
      }}
    >
      {children}
    </OrbitContext.Provider>
  );
}

export function useOrbit() {
  const ctx = useContext(OrbitContext);
  if (!ctx) throw new Error("useOrbit must be used inside OrbitProvider");
  return ctx;
}

export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}
