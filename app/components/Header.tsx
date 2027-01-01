"use client";

import { useEffect, useState } from "react";
import { PROMO_CODE, usePromoActive } from "@/lib/promo";
import { useLanguage } from "./LanguageProvider";

const SECTIONS = ["calculator", "architecture", "spreadsheets", "guide", "faq"];
const STRIP_KEY = "vivian-risk-lab-strip-hidden";

export function Header() {
  const { lang, setLang, t } = useLanguage();
  const promo = usePromoActive();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const [stripHidden, setStripHidden] = useState(false);

  useEffect(() => {
    try {
      setStripHidden(window.sessionStorage.getItem(STRIP_KEY) === "1");
    } catch {
      // Ignore blocked storage.
    }
  }, []);

  useEffect(() => {
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8);
        ticking = false;
      });
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const targets = SECTIONS.map((id) => document.getElementById(id)).filter(
      (node): node is HTMLElement => node !== null,
    );
    if (!("IntersectionObserver" in window) || targets.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    targets.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  function hideStrip() {
    setStripHidden(true);
    try {
      window.sessionStorage.setItem(STRIP_KEY, "1");
    } catch {
      // Ignore blocked storage.
    }
  }

  const links = [
    { id: "calculator", label: t.navCalculator },
    { id: "spreadsheets", label: t.navSpreadsheets },
    { id: "guide", label: t.navGuide },
    { id: "faq", label: t.navFaq },
  ];
  const isActive = (id: string) =>
    active === id || (id === "spreadsheets" && active === "architecture");

  return (
    <>
      {promo && !stripHidden ? (
        <div className="promo-strip" role="region" aria-label={t.promoStripLead}>
          <div className="wrap promo-strip-inner">
            <p>
              <span className="promo-strip-tag">{t.promoStripLead}</span>
              <span>
                {t.promoStripBody} <code>{PROMO_CODE}</code> {t.promoStripEnds}
              </span>
              <a href="#spreadsheets">{t.promoStripCta} →</a>
            </p>
            <button
              type="button"
              className="promo-strip-close"
              aria-label={t.promoDismiss}
              onClick={hideStrip}
            >
              ×
            </button>
          </div>
        </div>
      ) : null}
      <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="wrap header-inner">
          <a className="brand" href="#top">
            <span className="brand-mark" aria-hidden="true">
              VR
            </span>
            <span className="brand-text">
              <span className="brand-name">Vivian Risk Lab</span>
              <span className="brand-kicker">{t.brandKicker}</span>
            </span>
          </a>
          <nav className="nav" aria-label={t.navLabel}>
            {links.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={isActive(link.id) ? "true" : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <a className="nav-cta" href="#spreadsheets">
            {t.navCta}
          </a>
          <div className="lang-toggle" role="group" aria-label={t.langLabel}>
            <button
              type="button"
              aria-pressed={lang === "en"}
              onClick={() => setLang("en")}
            >
              EN
            </button>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              aria-pressed={lang === "zh"}
              onClick={() => setLang("zh")}
            >
              中文
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
