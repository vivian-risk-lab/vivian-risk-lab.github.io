"use client";

import { SUPPORT_EMAIL } from "@/lib/promo";
import { useLanguage } from "./LanguageProvider";

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <p className="footer-brand">Vivian Risk Lab</p>
          <p>{t.footerBlurb}</p>
        </div>
        <div>
          <p className="footer-label">{t.support}</p>
          <p>
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          </p>
        </div>
        <div className="footer-disclaimer">
          <p>{t.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
