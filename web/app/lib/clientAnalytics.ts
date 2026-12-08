"use client";

import {
  buildAttributionFromUrl,
  sanitizeAnalyticsProperties,
  type AnalyticsEventName,
  type AttributionParams,
} from "./analytics";

const ANONYMOUS_ID_KEY = "mdd_anonymous_id";
const ATTRIBUTION_KEY = "mdd_attribution";

function safeRandomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `anon_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be unavailable */
  }
}

export function getMddAnonymousId(): string {
  if (typeof window === "undefined") return safeRandomId();
  const existing = window.localStorage.getItem(ANONYMOUS_ID_KEY);
  if (existing) return existing;
  const next = safeRandomId();
  window.localStorage.setItem(ANONYMOUS_ID_KEY, next);
  return next;
}

export function captureCurrentAttribution(): AttributionParams {
  if (typeof window === "undefined") return {};
  const existing = readJson<AttributionParams>(ATTRIBUTION_KEY, {});
  const latest = buildAttributionFromUrl(window.location.href);
  const merged = { ...existing, ...latest };
  if (Object.keys(merged).length > 0) writeJson(ATTRIBUTION_KEY, merged);
  return merged;
}

export function getStoredAttribution(): AttributionParams {
  if (typeof window === "undefined") return {};
  return readJson<AttributionParams>(ATTRIBUTION_KEY, {});
}

function dispatchClientGtagEvent(
  eventName: AnalyticsEventName,
  properties: Record<string, unknown>,
): void {
  const payload =
    eventName === "cta_clicked"
      ? { ...properties, transport_type: "beacon" }
      : properties;
  const win = window as unknown as {
    gtag?: (command: "event", name: string, params: Record<string, unknown>) => void;
  };
  if (typeof win.gtag === "function") {
    win.gtag("event", eventName, payload);
    return;
  }

  // gtag.js loads with strategy="lazyOnload" to protect LCP, so mount events
  // wait briefly until window.gtag initializes after load/config.
  let attempts = 0;
  const timer = window.setInterval(() => {
    attempts += 1;
    if (typeof win.gtag === "function") {
      window.clearInterval(timer);
      win.gtag("event", eventName, payload);
    } else if (attempts >= 25) {
      window.clearInterval(timer);
    }
  }, 200);
}

export function trackAnalyticsEvent(
  eventName: AnalyticsEventName,
  properties: Record<string, unknown> = {},
): void {
  if (typeof window === "undefined") return;
  const anonymousId = getMddAnonymousId();
  const attribution = { ...captureCurrentAttribution(), ...getStoredAttribution() };
  const sanitizedProperties = sanitizeAnalyticsProperties(properties);

  dispatchClientGtagEvent(eventName, sanitizedProperties);

  void fetch("/api/analytics", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-MDD-Anonymous-ID": anonymousId,
    },
    keepalive: true,
    body: JSON.stringify({
      eventName,
      eventId: safeRandomId(),
      anonymousId,
      url: window.location.href,
      attribution,
      properties: sanitizedProperties,
      skipGa4: true,
    }),
  }).catch(() => {
    /* analytics must never block the product flow */
  });
}
