"use client";

import { useEffect, type AnchorHTMLAttributes, type ReactNode } from "react";
import type { AnalyticsEventName } from "../lib/analytics";
import { captureCurrentAttribution, trackAnalyticsEvent } from "../lib/clientAnalytics";

interface AnalyticsEventMountProps {
  eventName: AnalyticsEventName;
  properties?: Record<string, unknown>;
}

/** Fires an analytics event once on client mount (e.g. server-rendered SEO hubs). */
export function AnalyticsEventMount({
  eventName,
  properties,
}: AnalyticsEventMountProps) {
  useEffect(() => {
    captureCurrentAttribution();
    trackAnalyticsEvent(eventName, properties);
    // Intentionally fire once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

interface TrackedMastLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  placement: string;
  careerId?: string | null;
  children: ReactNode;
}

/** Outbound link to the My AI Skill Tutor assessment that records cta_clicked. */
export function TrackedMastLink({
  placement,
  careerId,
  onClick,
  children,
  ...rest
}: TrackedMastLinkProps) {
  return (
    <a
      {...rest}
      onClick={(event) => {
        trackAnalyticsEvent("cta_clicked", {
          destination: "mast_assessment",
          placement,
          ...(careerId ? { career_id: careerId } : {}),
        });
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}
