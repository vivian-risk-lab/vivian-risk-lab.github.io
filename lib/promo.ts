"use client";

import { useEffect, useState } from "react";

export const FREE_SHEET = "https://vivianrisklab.gumroad.com/l/ticoss";
export const PRO_SHEET = "https://vivianrisklab.gumroad.com/l/ojrjfi";
export const PRO_SHEET_PROMO = "https://vivianrisklab.gumroad.com/l/ojrjfi/LAUNCH24";
export const SUPPORT_EMAIL = "geng-muse-1453@muse.ai";

export function asset(path: string): string {
  return path;
}

export const PROMO_CODE = "LAUNCH24";

// LAUNCH24 is valid through Jan 10, 2027 23:59:59 PST (2027-01-11 07:59:59 UTC).
export const PROMO_ENDS_AT = Date.UTC(2027, 0, 11, 7, 59, 59);

const ACTIVE_AT_BUILD = Date.now() < PROMO_ENDS_AT;

export function isPromoActive(now: number = Date.now()): boolean {
  return now < PROMO_ENDS_AT;
}

export function proCheckoutUrl(promoActive: boolean = isPromoActive()): string {
  return promoActive ? PRO_SHEET_PROMO : PRO_SHEET;
}

export function usePromoActive(): boolean {
  const [active, setActive] = useState(ACTIVE_AT_BUILD);
  useEffect(() => {
    setActive(isPromoActive());
  }, []);
  return active;
}

export const GUMROAD_LINK = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;
